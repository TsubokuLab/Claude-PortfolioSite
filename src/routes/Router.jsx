import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ScrollToTop from './ScrollToTop';
import RouteMetadata from './RouteMetadata';
import Layout from '../components/layout/Layout';
import NotFoundPage from '../pages/NotFoundPage';

const HomePage = lazy(() => import('../pages/HomePage'));
const ProfilePage = lazy(() => import('../pages/ProfilePage'));
const WorksPage = lazy(() => import('../pages/WorksPage'));
const WorkDetailPage = lazy(() => import('../pages/WorkDetailPage'));
const ActivityPage = lazy(() => import('../pages/ActivityPage'));
const ContactPage = lazy(() => import('../pages/ContactPage'));
const AdminRoutes = import.meta.env.DEV ? lazy(() => import('../pages/admin/AdminRoutes')) : null;

export default function AppRouter() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '');
  return (
    <BrowserRouter basename={basename}>
      <RouteMetadata />
      <ScrollToTop />
      <Suspense fallback={<div className="loading-container" role="status"><div className="loading-spinner" /><p>読み込み中...</p></div>}>
        <Routes>
          {AdminRoutes && <Route path="/admin/*" element={<AdminRoutes />} />}
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="works" element={<WorksPage />} />
            <Route path="works/:workId" element={<WorkDetailPage />} />
            <Route path="activity" element={<ActivityPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
