import type { CEFR, Pack, POS, Word } from './types';
import { TOP1000_RAW } from './top1000';

/**
 * Vocabulary is authored as compact pipe-separated lines so new packs are easy to add:
 *   english | türkçe | pos | phonetic | example sentence | örnek cümle | emoji
 * pos: n, v, adj, adv, prep, pron, ph
 * To add a pack: append an entry to RAW_PACKS with a level, category, emoji and lines.
 */
const POS_MAP: Record<string, POS> = {
  n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb', prep: 'preposition', pron: 'pronoun', ph: 'phrase',
};

interface RawPack { level: CEFR; category: string; emoji: string; lines: string }

const RAW_PACKS: RawPack[] = [
  // ───────────────────────────── A1 ─────────────────────────────
  {
    level: 'A1', category: 'Ev ve Aile', emoji: '🏡', lines: `
house|ev|n|/haʊs/|This is my house.|Bu benim evim.|🏠
family|aile|n|/ˈfæməli/|My family is big.|Ailem kalabalık.|👨‍👩‍👧
mother|anne|n|/ˈmʌðər/|My mother is a teacher.|Annem bir öğretmen.|👩
father|baba|n|/ˈfɑːðər/|My father cooks dinner.|Babam akşam yemeği pişirir.|👨
brother|erkek kardeş|n|/ˈbrʌðər/|My brother is ten years old.|Erkek kardeşim on yaşında.|👦
sister|kız kardeş|n|/ˈsɪstər/|Her sister likes music.|Kız kardeşi müziği sever.|👧
room|oda|n|/ruːm/|My room is small but nice.|Odam küçük ama güzel.|🛏️
door|kapı|n|/dɔːr/|Please close the door.|Lütfen kapıyı kapat.|🚪
window|pencere|n|/ˈwɪndoʊ/|Open the window, please.|Pencereyi aç lütfen.|🪟
table|masa|n|/ˈteɪbəl/|The keys are on the table.|Anahtarlar masanın üstünde.|🪑
bed|yatak|n|/bed/|I go to bed at ten.|Saat onda yatağa giderim.|🛏️
kitchen|mutfak|n|/ˈkɪtʃɪn/|We eat in the kitchen.|Mutfakta yemek yeriz.|🍳`,
  },
  {
    level: 'A1', category: 'Yiyecek ve İçecek', emoji: '🍎', lines: `
apple|elma|n|/ˈæpəl/|I eat an apple every day.|Her gün bir elma yerim.|🍎
bread|ekmek|n|/bred/|We buy fresh bread.|Taze ekmek alırız.|🍞
water|su|n|/ˈwɔːtər/|Can I have some water?|Biraz su alabilir miyim?|💧
milk|süt|n|/mɪlk/|The cat drinks milk.|Kedi süt içer.|🥛
cheese|peynir|n|/tʃiːz/|I like cheese for breakfast.|Kahvaltıda peyniri severim.|🧀
egg|yumurta|n|/eɡ/|She boils an egg.|O bir yumurta haşlıyor.|🥚
tea|çay|n|/tiː/|Turkish people love tea.|Türkler çayı çok sever.|🍵
coffee|kahve|n|/ˈkɔːfi/|I drink coffee in the morning.|Sabahları kahve içerim.|☕
fish|balık|n|/fɪʃ/|We eat fish on Fridays.|Cumaları balık yeriz.|🐟
soup|çorba|n|/suːp/|This soup is very hot.|Bu çorba çok sıcak.|🍲
eat|yemek|v|/iːt/|Let's eat together.|Hadi birlikte yiyelim.|🍽️
drink|içmek|v|/drɪŋk/|Drink more water.|Daha çok su iç.|🥤`,
  },
  {
    level: 'A1', category: 'Hayvanlar', emoji: '🐾', lines: `
cat|kedi|n|/kæt/|The cat is sleeping.|Kedi uyuyor.|🐱
dog|köpek|n|/dɔːɡ/|My dog loves the park.|Köpeğim parkı çok sever.|🐶
bird|kuş|n|/bɜːrd/|A bird is singing.|Bir kuş şarkı söylüyor.|🐦
horse|at|n|/hɔːrs/|The horse runs fast.|At hızlı koşar.|🐴
cow|inek|n|/kaʊ/|The cow gives milk.|İnek süt verir.|🐄
rabbit|tavşan|n|/ˈræbɪt/|The rabbit eats carrots.|Tavşan havuç yer.|🐰
bear|ayı|n|/ber/|A bear lives in the forest.|Ormanda bir ayı yaşar.|🐻
duck|ördek|n|/dʌk/|Ducks swim in the lake.|Ördekler gölde yüzer.|🦆
bee|arı|n|/biː/|The bee makes honey.|Arı bal yapar.|🐝
fox|tilki|n|/fɑːks/|The fox is clever.|Tilki zekidir.|🦊`,
  },
  {
    level: 'A1', category: 'Renkler ve Sıfatlar', emoji: '🎨', lines: `
red|kırmızı|adj|/red/|She has a red bag.|Onun kırmızı bir çantası var.|🔴
blue|mavi|adj|/bluː/|The sky is blue.|Gökyüzü mavi.|🔵
green|yeşil|adj|/ɡriːn/|Leaves are green in spring.|Yapraklar baharda yeşildir.|🟢
yellow|sarı|adj|/ˈjeloʊ/|The sun looks yellow.|Güneş sarı görünür.|🟡
big|büyük|adj|/bɪɡ/|That is a big tree.|Şu büyük bir ağaç.|🐘
small|küçük|adj|/smɔːl/|I have a small garden.|Küçük bir bahçem var.|🐭
beautiful|güzel|adj|/ˈbjuːtɪfəl/|What a beautiful day!|Ne güzel bir gün!|🌸
happy|mutlu|adj|/ˈhæpi/|I am happy today.|Bugün mutluyum.|😊
sad|üzgün|adj|/sæd/|Why are you sad?|Neden üzgünsün?|😢
fast|hızlı|adj|/fæst/|The train is very fast.|Tren çok hızlı.|⚡
slow|yavaş|adj|/sloʊ/|The turtle is slow.|Kaplumbağa yavaştır.|🐢
new|yeni|adj|/nuː/|I have a new phone.|Yeni bir telefonum var.|✨`,
  },
  {
    level: 'A1', category: 'Günlük Eylemler', emoji: '⏰', lines: `
go|gitmek|v|/ɡoʊ/|I go to school by bus.|Okula otobüsle giderim.|🚶
come|gelmek|v|/kʌm/|Come here, please.|Buraya gel lütfen.|👋
sleep|uyumak|v|/sliːp/|Babies sleep a lot.|Bebekler çok uyur.|😴
read|okumak|v|/riːd/|I read a book every night.|Her gece bir kitap okurum.|📖
write|yazmak|v|/raɪt/|Write your name here.|Adını buraya yaz.|✍️
speak|konuşmak|v|/spiːk/|Do you speak English?|İngilizce konuşuyor musun?|🗣️
listen|dinlemek|v|/ˈlɪsən/|Listen to the teacher.|Öğretmeni dinle.|👂
walk|yürümek|v|/wɔːk/|We walk in the park.|Parkta yürürüz.|🚶‍♀️
open|açmak|v|/ˈoʊpən/|Open your book.|Kitabını aç.|📂
help|yardım etmek|v|/help/|Can you help me?|Bana yardım edebilir misin?|🤝
play|oynamak|v|/pleɪ/|Children play outside.|Çocuklar dışarıda oynar.|⚽
work|çalışmak|v|/wɜːrk/|She works in a hospital.|O bir hastanede çalışır.|💼`,
  },
  {
    level: 'A1', category: 'Şehir ve Ulaşım', emoji: '🏙️', lines: `
city|şehir|n|/ˈsɪti/|Istanbul is a big city.|İstanbul büyük bir şehir.|🏙️
street|sokak|n|/striːt/|I live on this street.|Bu sokakta yaşıyorum.|🛣️
car|araba|n|/kɑːr/|His car is white.|Onun arabası beyaz.|🚗
bus|otobüs|n|/bʌs/|The bus is late.|Otobüs gecikti.|🚌
train|tren|n|/treɪn/|We take the train to Ankara.|Ankara'ya trenle gideriz.|🚆
shop|dükkan|n|/ʃɑːp/|The shop opens at nine.|Dükkan dokuzda açılır.|🏪
school|okul|n|/skuːl/|The school is near my house.|Okul evime yakın.|🏫
park|park|n|/pɑːrk/|Let's meet at the park.|Parkta buluşalım.|🌳
hospital|hastane|n|/ˈhɑːspɪtəl/|The hospital is open all night.|Hastane bütün gece açık.|🏥
bridge|köprü|n|/brɪdʒ/|We cross the bridge.|Köprüden geçeriz.|🌉`,
  },
  {
    level: 'A1', category: 'Zaman', emoji: '📅', lines: `
day|gün|n|/deɪ/|Have a nice day!|İyi günler!|☀️
night|gece|n|/naɪt/|The stars shine at night.|Yıldızlar gece parlar.|🌙
morning|sabah|n|/ˈmɔːrnɪŋ/|Good morning!|Günaydın!|🌅
week|hafta|n|/wiːk/|I see her every week.|Onu her hafta görürüm.|🗓️
year|yıl|n|/jɪr/|This year is special.|Bu yıl özel.|🎉
today|bugün|adv|/təˈdeɪ/|Today is Monday.|Bugün pazartesi.|📍
tomorrow|yarın|adv|/təˈmɑːroʊ/|See you tomorrow.|Yarın görüşürüz.|➡️
yesterday|dün|adv|/ˈjestərdeɪ/|It rained yesterday.|Dün yağmur yağdı.|⬅️
now|şimdi|adv|/naʊ/|I am busy now.|Şimdi meşgulüm.|⏱️
always|her zaman|adv|/ˈɔːlweɪz/|She is always on time.|O her zaman dakiktir.|♾️`,
  },
  {
    level: 'A1', category: 'Doğa', emoji: '🌿', lines: `
tree|ağaç|n|/triː/|This tree is very old.|Bu ağaç çok yaşlı.|🌳
flower|çiçek|n|/ˈflaʊər/|She gives me a flower.|Bana bir çiçek verir.|🌼
sun|güneş|n|/sʌn/|The sun is shining.|Güneş parlıyor.|🌞
rain|yağmur|n|/reɪn/|I like the sound of rain.|Yağmurun sesini severim.|🌧️
snow|kar|n|/snoʊ/|Snow is white and cold.|Kar beyaz ve soğuktur.|❄️
sea|deniz|n|/siː/|We swim in the sea.|Denizde yüzeriz.|🌊
mountain|dağ|n|/ˈmaʊntən/|The mountain is high.|Dağ yüksek.|⛰️
river|nehir|n|/ˈrɪvər/|A river runs through the city.|Şehirden bir nehir geçer.|🏞️
forest|orman|n|/ˈfɔːrɪst/|We walk in the forest.|Ormanda yürüyüş yaparız.|🌲
leaf|yaprak|n|/liːf/|A leaf falls from the tree.|Ağaçtan bir yaprak düşer.|🍃`,
  },
  {
    level: 'A1', category: 'Vücut', emoji: '🖐️', lines: `
head|baş|n|/hed/|My head hurts.|Başım ağrıyor.|🙆
eye|göz|n|/aɪ/|She has green eyes.|Onun yeşil gözleri var.|👁️
hand|el|n|/hænd/|Wash your hands.|Ellerini yıka.|✋
foot|ayak|n|/fʊt/|My foot is cold.|Ayağım üşüyor.|🦶
mouth|ağız|n|/maʊθ/|Open your mouth.|Ağzını aç.|👄
heart|kalp|n|/hɑːrt/|My heart beats fast.|Kalbim hızlı atıyor.|❤️
ear|kulak|n|/ɪr/|Rabbits have long ears.|Tavşanların uzun kulakları var.|👂
hair|saç|n|/her/|Her hair is long.|Onun saçı uzun.|💇`,
  },
  {
    level: 'A1', category: 'Okul ve İş', emoji: '🎒', lines: `
book|kitap|n|/bʊk/|This book is interesting.|Bu kitap ilginç.|📕
pen|kalem|n|/pen/|Can I borrow your pen?|Kalemini ödünç alabilir miyim?|🖊️
teacher|öğretmen|n|/ˈtiːtʃər/|Our teacher is kind.|Öğretmenimiz naziktir.|🧑‍🏫
student|öğrenci|n|/ˈstuːdənt/|He is a good student.|O iyi bir öğrenci.|🧑‍🎓
friend|arkadaş|n|/frend/|She is my best friend.|O benim en iyi arkadaşım.|🫂
question|soru|n|/ˈkwestʃən/|I have a question.|Bir sorum var.|❓
answer|cevap|n|/ˈænsər/|That is the right answer.|Doğru cevap bu.|💬
learn|öğrenmek|v|/lɜːrn/|I want to learn English.|İngilizce öğrenmek istiyorum.|🧠`,
  },

  // ───────────────────────────── A2 ─────────────────────────────
  {
    level: 'A2', category: 'Seyahat', emoji: '✈️', lines: `
travel|seyahat etmek|v|/ˈtrævəl/|I love to travel by train.|Trenle seyahat etmeyi severim.|🧳
ticket|bilet|n|/ˈtɪkɪt/|Two tickets, please.|İki bilet lütfen.|🎫
airport|havalimanı|n|/ˈerpɔːrt/|The airport is far away.|Havalimanı çok uzak.|🛫
passport|pasaport|n|/ˈpæspɔːrt/|Don't forget your passport.|Pasaportunu unutma.|🛂
luggage|bagaj|n|/ˈlʌɡɪdʒ/|My luggage is heavy.|Bagajım ağır.|🧳
journey|yolculuk|n|/ˈdʒɜːrni/|It was a long journey.|Uzun bir yolculuktu.|🗺️
abroad|yurt dışında|adv|/əˈbrɔːd/|She studies abroad.|O yurt dışında okuyor.|🌍
arrive|varmak|v|/əˈraɪv/|We arrive at noon.|Öğlen varırız.|📍
leave|ayrılmak|v|/liːv/|The bus leaves at six.|Otobüs altıda kalkar.|🚏
map|harita|n|/mæp/|Look at the map.|Haritaya bak.|🗺️`,
  },
  {
    level: 'A2', category: 'Duygular', emoji: '💛', lines: `
angry|kızgın|adj|/ˈæŋɡri/|Don't be angry with me.|Bana kızma.|😠
tired|yorgun|adj|/ˈtaɪərd/|I am tired after work.|İşten sonra yorgunum.|🥱
afraid|korkmuş|adj|/əˈfreɪd/|She is afraid of spiders.|O örümceklerden korkar.|😨
excited|heyecanlı|adj|/ɪkˈsaɪtɪd/|We are excited about the trip.|Gezi için heyecanlıyız.|🤩
bored|sıkılmış|adj|/bɔːrd/|The kids are bored.|Çocuklar sıkıldı.|😑
proud|gururlu|adj|/praʊd/|I am proud of you.|Seninle gurur duyuyorum.|🥹
worried|endişeli|adj|/ˈwɜːrid/|Mom looks worried.|Annem endişeli görünüyor.|😟
calm|sakin|adj|/kɑːm/|Stay calm and breathe.|Sakin kal ve nefes al.|😌`,
  },
  {
    level: 'A2', category: 'Alışveriş', emoji: '🛍️', lines: `
buy|satın almak|v|/baɪ/|I want to buy a jacket.|Bir ceket almak istiyorum.|🛒
sell|satmak|v|/sel/|They sell fresh fruit.|Taze meyve satıyorlar.|🏷️
price|fiyat|n|/praɪs/|What is the price?|Fiyatı nedir?|💲
cheap|ucuz|adj|/tʃiːp/|These shoes are cheap.|Bu ayakkabılar ucuz.|🪙
expensive|pahalı|adj|/ɪkˈspensɪv/|That watch is expensive.|O saat pahalı.|💎
money|para|n|/ˈmʌni/|I don't have much money.|Çok param yok.|💵
size|beden|n|/saɪz/|Do you have a bigger size?|Daha büyük bedeniniz var mı?|📏
pay|ödemek|v|/peɪ/|Can I pay by card?|Kartla ödeyebilir miyim?|💳`,
  },
  {
    level: 'A2', category: 'Sağlık', emoji: '🩺', lines: `
doctor|doktor|n|/ˈdɑːktər/|I need to see a doctor.|Doktora görünmem gerek.|🧑‍⚕️
medicine|ilaç|n|/ˈmedɪsən/|Take this medicine twice a day.|Bu ilacı günde iki kez al.|💊
healthy|sağlıklı|adj|/ˈhelθi/|Vegetables are healthy.|Sebzeler sağlıklıdır.|🥦
ill|hasta|adj|/ɪl/|He is ill today.|O bugün hasta.|🤒
pain|ağrı|n|/peɪn/|I have a pain in my back.|Sırtımda ağrı var.|🤕
rest|dinlenmek|v|/rest/|You should rest.|Dinlenmelisin.|🛋️
exercise|egzersiz|n|/ˈeksərsaɪz/|Exercise is good for you.|Egzersiz sana iyi gelir.|🏃
sleepy|uykulu|adj|/ˈsliːpi/|I feel sleepy.|Uykum geldi.|😪`,
  },

  // ───────────────────────────── B1 ─────────────────────────────
  {
    level: 'B1', category: 'İş Hayatı', emoji: '💼', lines: `
career|kariyer|n|/kəˈrɪr/|She has a great career.|Harika bir kariyeri var.|📈
salary|maaş|n|/ˈsæləri/|His salary is good.|Maaşı iyi.|💰
meeting|toplantı|n|/ˈmiːtɪŋ/|The meeting starts at ten.|Toplantı onda başlıyor.|🗓️
deadline|son teslim tarihi|n|/ˈdedlaɪn/|The deadline is Friday.|Son teslim tarihi cuma.|⏳
improve|geliştirmek|v|/ɪmˈpruːv/|I want to improve my English.|İngilizcemi geliştirmek istiyorum.|📶
achieve|başarmak|v|/əˈtʃiːv/|You can achieve your goals.|Hedeflerine ulaşabilirsin.|🏆
skill|beceri|n|/skɪl/|Cooking is a useful skill.|Yemek yapmak faydalı bir beceri.|🛠️
experience|deneyim|n|/ɪkˈspɪriəns/|He has a lot of experience.|Çok deneyimi var.|🎓`,
  },
  {
    level: 'B1', category: 'Çevre', emoji: '🌎', lines: `
environment|çevre|n|/ɪnˈvaɪrənmənt/|We must protect the environment.|Çevreyi korumalıyız.|🌱
pollution|kirlilik|n|/pəˈluːʃən/|Air pollution is a big problem.|Hava kirliliği büyük bir sorun.|🏭
recycle|geri dönüştürmek|v|/riːˈsaɪkəl/|We recycle paper and glass.|Kağıt ve camı geri dönüştürürüz.|♻️
climate|iklim|n|/ˈklaɪmət/|The climate is changing.|İklim değişiyor.|🌡️
energy|enerji|n|/ˈenərdʒi/|Solar energy is clean.|Güneş enerjisi temizdir.|🔋
waste|atık|n|/weɪst/|Reduce your waste.|Atığını azalt.|🗑️
protect|korumak|v|/prəˈtekt/|Trees protect the soil.|Ağaçlar toprağı korur.|🛡️
nature|doğa|n|/ˈneɪtʃər/|I feel calm in nature.|Doğada sakin hissederim.|🏞️`,
  },

  // ───────────────────────────── B2 ─────────────────────────────
  {
    level: 'B2', category: 'Fikirler', emoji: '💡', lines: `
argue|tartışmak|v|/ˈɑːrɡjuː/|They argue about politics.|Siyaset hakkında tartışırlar.|🗯️
evidence|kanıt|n|/ˈevɪdəns/|There is no evidence.|Hiç kanıt yok.|🔎
assume|varsaymak|v|/əˈsuːm/|Don't assume the worst.|En kötüsünü varsayma.|🤔
convince|ikna etmek|v|/kənˈvɪns/|She convinced me to stay.|Beni kalmaya ikna etti.|🤝
reliable|güvenilir|adj|/rɪˈlaɪəbəl/|He is a reliable friend.|O güvenilir bir arkadaş.|🔒
significant|önemli|adj|/sɪɡˈnɪfɪkənt/|It was a significant change.|Önemli bir değişiklikti.|❗
approach|yaklaşım|n|/əˈproʊtʃ/|We need a new approach.|Yeni bir yaklaşıma ihtiyacımız var.|🧭
outcome|sonuç|n|/ˈaʊtkʌm/|The outcome was positive.|Sonuç olumluydu.|🎯`,
  },

  // ───────────────────────────── C1 ─────────────────────────────
  {
    level: 'C1', category: 'Akademik', emoji: '🎓', lines: `
ambiguous|belirsiz|adj|/æmˈbɪɡjuəs/|His answer was ambiguous.|Cevabı belirsizdi.|🌫️
comprehensive|kapsamlı|adj|/ˌkɑːmprɪˈhensɪv/|This is a comprehensive guide.|Bu kapsamlı bir rehber.|📚
inevitable|kaçınılmaz|adj|/ɪnˈevɪtəbəl/|Change is inevitable.|Değişim kaçınılmazdır.|🌀
meticulous|titiz|adj|/məˈtɪkjələs/|She is meticulous in her work.|İşinde çok titizdir.|🔬
undermine|baltalamak|v|/ˌʌndərˈmaɪn/|Lies undermine trust.|Yalanlar güveni baltalar.|⛏️
profound|derin|adj|/prəˈfaʊnd/|The book had a profound effect.|Kitabın derin bir etkisi oldu.|🌊
scrutiny|inceleme|n|/ˈskruːtəni/|The plan is under scrutiny.|Plan inceleme altında.|🧐
resilient|dayanıklı|adj|/rɪˈzɪliənt/|Children are resilient.|Çocuklar dayanıklıdır.|🌵`,
  },
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

function parsePack(raw: RawPack): Pack {
  const words: Word[] = raw.lines
    .trim()
    .split('\n')
    .map((line) => {
      const [en, tr, pos, phonetic, example, exampleTr, emoji] = line.split('|').map((s) => s.trim());
      return {
        id: `${raw.level}-${slug(en)}`,
        en, tr, pos: POS_MAP[pos] ?? 'noun', phonetic, example, exampleTr, emoji,
        level: raw.level, category: raw.category,
      };
    });
  return { level: raw.level, category: raw.category, emoji: raw.emoji, words };
}

/**
 * The "1000 Kelime" deck: 50 lessons of 20 words, grouped into 10 parts of 5 lessons
 * so the pack grid stays short. Turkish verbs ending in -mek/-mak are tagged as verbs;
 * other word types are unknown in the source and stay unlabelled.
 */
function parseTop1000(): Pack[] {
  const parts = new Map<number, Word[]>();
  for (const line of TOP1000_RAW.trim().split('\n')) {
    const [rank, lesson, en, tr] = line.split('|');
    const part = Math.ceil(Number(lesson) / 5);
    const list = parts.get(part) ?? parts.set(part, []).get(part)!;
    list.push({
      id: `TOP-${rank}`, en, tr, pos: /m[ae]k$/.test(tr) ? 'verb' : 'other',
      phonetic: '', example: '', exampleTr: '', emoji: '', level: 'TOP',
      category: `Bölüm ${part} · Ders ${part * 5 - 4}–${part * 5}`,
    });
  }
  return [...parts.values()].map((words) => ({ level: 'TOP' as CEFR, category: words[0].category, emoji: '📚', words }));
}

export const PACKS: Pack[] = [...RAW_PACKS.map(parsePack), ...parseTop1000()];
export const BUILTIN_WORDS: Word[] = PACKS.flatMap((p) => p.words);
export const LEVELS: CEFR[] = ['MY', 'A1', 'A2', 'B1', 'B2', 'C1', 'TOP'];
