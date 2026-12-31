import { Navigate, Route, Routes, Link } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import { Layout } from './components/Layout';
import { TodayPage } from './pages/TodayPage';
import { EventsPage } from './pages/EventsPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { StudyPage } from './pages/StudyPage';
import { FlashcardsPage } from './pages/FlashcardsPage';
import { ExamPage } from './pages/ExamPage';
import { SkillsPage } from './pages/SkillsPage';
import { SkillGuidePage } from './pages/SkillGuidePage';
import { SpellingPage } from './pages/SpellingPage';
import { TipsPage } from './pages/TipsPage';
import { SearchPage } from './pages/SearchPage';
import { ProgressPage } from './pages/ProgressPage';
import { SettingsPage } from './pages/SettingsPage';
import { StudySheetPage } from './pages/StudySheetPage';
import { ReadinessPage } from './pages/ReadinessPage';
import { MissedReviewPage } from './pages/MissedReviewPage';

function NotFoundPage() {
  return (
    <div className="wrap page">
      <div className="panel no-results not-found">
        <p className="eyebrow">Page not found</p>
        <h1 className="page-title">That page took a different route.</h1>
        <p className="section-lede">The link may be old, or the page may have moved. Start from Today or browse the event catalog.</p>
        <div className="empty-actions">
          <Link to="/today" className="btn btn-primary"><Home size={16} aria-hidden="true" /> Go to Today</Link>
          <Link to="/events" className="btn btn-secondary"><ArrowLeft size={16} aria-hidden="true" /> Browse events</Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/today" replace />} />
        <Route path="today" element={<TodayPage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="events/:eventId" element={<EventDetailPage />} />
        <Route path="events/:eventId/print" element={<StudySheetPage />} />
        <Route path="study" element={<StudyPage />} />
        <Route path="study/flashcards" element={<FlashcardsPage />} />
        <Route path="study/exam" element={<ExamPage />} />
        <Route path="study/skills" element={<SkillsPage />} />
        <Route path="study/readiness" element={<ReadinessPage />} />
        <Route path="study/review-missed" element={<MissedReviewPage />} />
        <Route path="study/skills/:guideId" element={<SkillGuidePage />} />
        <Route path="study/spelling" element={<SpellingPage />} />
        <Route path="study/tips" element={<TipsPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="progress" element={<ProgressPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
