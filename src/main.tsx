import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { StoreProvider, useStore } from './lib/store';
import { TabBar } from './components/ui';
import { Home } from './screens/Home';
import { Learn, Words } from './screens/Learn';
import { Session } from './screens/Session';
import { QuizHub, QuizRun } from './screens/Quiz';
import { Forest } from './screens/Forest';
import { Achievements, Profile, Stats } from './screens/Profile';
import { EventLayer, Onboarding } from './screens/Overlays';
import './styles/app.css';

function Screen() {
  const { route } = useStore();
  switch (route.name) {
    case 'home': return <Home />;
    case 'learn': return <Learn />;
    case 'quiz': return <QuizHub />;
    case 'forest': return <Forest />;
    case 'profile': return <Profile />;
    case 'session': return <Session route={route} />;
    case 'quizRun': return <QuizRun kind={route.kind} level={route.level} category={route.category} />;
    case 'words': return <Words level={route.level} category={route.category} favorites={route.favorites} />;
    case 'stats': return <Stats />;
    case 'achievements': return <Achievements />;
  }
}

function App() {
  const { state, route, dir } = useStore();
  if (!state.onboarded) return <div className="app"><Onboarding /></div>;
  const immersive = route.name === 'session' || route.name === 'quizRun';
  return (
    <div className="app">
      <div key={JSON.stringify(route)} className={`page dir-${dir}`}>
        <Screen />
      </div>
      {!immersive && <TabBar />}
      <EventLayer />
    </div>
  );
}

// Offline support once installed (production builds only, so dev reloads stay fresh).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider><App /></StoreProvider>
  </StrictMode>,
);
