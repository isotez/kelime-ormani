/** Pronunciation via the Web Speech API and tiny synthesized UI sounds (no asset files). */
let enVoice: SpeechSynthesisVoice | null = null;

function pickVoice() {
  if (typeof speechSynthesis === 'undefined') return null;
  const voices = speechSynthesis.getVoices();
  enVoice =
    voices.find((v) => /en[-_]US/i.test(v.lang) && /natural|google|samantha|aria|jenny/i.test(v.name)) ??
    voices.find((v) => /en[-_]US/i.test(v.lang)) ??
    voices.find((v) => v.lang.startsWith('en')) ?? null;
  return enVoice;
}
if (typeof speechSynthesis !== 'undefined') {
  pickVoice();
  speechSynthesis.onvoiceschanged = pickVoice;
}

export function speak(text: string, rate = 0.9) {
  if (typeof speechSynthesis === 'undefined') return false;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = rate;
  const v = enVoice ?? pickVoice();
  if (v) u.voice = v;
  speechSynthesis.speak(u);
  return true;
}

let ctx: AudioContext | null = null;
let enabled = true;
export const setSoundEnabled = (on: boolean) => { enabled = on; };

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.12) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, ctx.currentTime + start);
  g.gain.linearRampToValueAtTime(gain, ctx.currentTime + start + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + start);
  o.stop(ctx.currentTime + start + dur + 0.05);
}

export function sfx(kind: 'correct' | 'wrong' | 'tap' | 'flip' | 'level' | 'complete' | 'plant') {
  if (!enabled) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') ctx.resume();
    switch (kind) {
      case 'correct': tone(660, 0, 0.12); tone(990, 0.08, 0.22); break;
      case 'wrong': tone(220, 0, 0.18, 'triangle', 0.1); tone(180, 0.1, 0.25, 'triangle', 0.1); break;
      case 'tap': tone(520, 0, 0.05, 'sine', 0.05); break;
      case 'flip': tone(400, 0, 0.08, 'sine', 0.05); tone(600, 0.04, 0.08, 'sine', 0.04); break;
      case 'plant': tone(392, 0, 0.12); tone(523, 0.1, 0.12); tone(784, 0.2, 0.3); break;
      case 'level': [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.1, 0.3, 'triangle', 0.1)); break;
      case 'complete': [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.08, 0.35, 'sine', 0.09)); break;
    }
  } catch { /* audio unavailable */ }
}
