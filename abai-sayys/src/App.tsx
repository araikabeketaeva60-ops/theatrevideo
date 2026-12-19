import { useEffect, useState } from 'react';
import { StoreProvider, useStore } from './state/store';
import { ScorePops, TopBar } from './components/common';
import { TeacherControls } from './components/TeacherControls';
import { HomePage } from './pages/HomePage';
import { QuizGame } from './pages/QuizGame';
import { PoetryGame } from './pages/PoetryGame';
import { ProseGame } from './pages/ProseGame';
import { MicrophoneGame } from './pages/MicrophoneGame';
import { MindMapGame } from './pages/MindMapGame';
import { PuzzleGame } from './pages/PuzzleGame';
import { ScenarioGame } from './pages/ScenarioGame';
import { FinalQuizGame } from './pages/FinalQuizGame';
import { ResultsDashboard } from './pages/ResultsDashboard';
import { WinnerScreen } from './pages/WinnerScreen';
import { RulesPage } from './pages/RulesPage';
import { ContentEditor } from './pages/ContentEditor';
import shelfL from './assets/shelf_l.webp';
import shelfR from './assets/shelf_r.webp';

function Screen() {
  const { state } = useStore();
  switch (state.screen) {
    case 'quiz': return <QuizGame />;
    case 'poetry': return <PoetryGame />;
    case 'prose': return <ProseGame />;
    case 'mic': return <MicrophoneGame />;
    case 'mindmap': return <MindMapGame />;
    case 'puzzle': return <PuzzleGame />;
    case 'scenario': return <ScenarioGame />;
    case 'final': return <FinalQuizGame />;
    case 'results': return <ResultsDashboard />;
    case 'winner': return <WinnerScreen />;
    case 'rules': return <RulesPage />;
    case 'editor': return <ContentEditor />;
    default: return <HomePage />;
  }
}

function Shell() {
  const { state } = useStore();
  const [teacher, setTeacher] = useState(false);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [state.screen]);
  return (
    <div className="app">
      <div className="bg" aria-hidden>
        <img className="bg-shelf l" src={shelfL} alt="" />
        <img className="bg-shelf r" src={shelfR} alt="" />
        <div className="bg-vignette" />
      </div>
      <TopBar onTeacher={() => setTeacher(true)} />
      <main className="screen" key={state.screen}>
        <Screen />
      </main>
      <TeacherControls open={teacher} onClose={() => setTeacher(false)} />
      <ScorePops />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
