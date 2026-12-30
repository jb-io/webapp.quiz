import { Navigate, Route, Routes } from 'react-router-dom';

import AdminLayout from './admin/AdminLayout.tsx';
import DataPage from './admin/DataPage.tsx';
import EditorPage from './admin/EditorPage.tsx';
import QuestionsPage from './admin/QuestionsPage.tsx';
import QuizPage from './admin/QuizPage.tsx';
import TriosPage from './admin/TriosPage.tsx';
import BadgesPage from './pages/BadgesPage.tsx';
import GamePage from './pages/GamePage.tsx';
import StartPage from './pages/StartPage.tsx';
import TruthPage from './pages/TruthPage.tsx';

/** Hash routes: they need no server configuration and work from file://. */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<StartPage />} />
      <Route path="/spiel" element={<GamePage />} />
      <Route path="/wahrheit" element={<TruthPage />} />
      <Route path="/abzeichen" element={<BadgesPage />} />
      <Route path="/verwaltung" element={<AdminLayout />}>
        <Route index element={<QuestionsPage />} />
        <Route path="frage/:id" element={<EditorPage />} />
        <Route path="wahrheit" element={<TriosPage />} />
        <Route path="quiz" element={<QuizPage />} />
        <Route path="daten" element={<DataPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
