import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './Dashboard';
import WorksAdmin from './WorksAdmin';
import ActivityAdmin from './ActivityAdmin';
import TagManagement from './TagManagement';
export default function AdminRoutes() {
  // Local development only; saves are JSON exports, not privileged server writes.
  if (!import.meta.env.DEV) return null;
  return (
    <Routes>
      <Route index element={<Dashboard />} />
      <Route path="works" element={<WorksAdmin />} />
      <Route path="activities" element={<ActivityAdmin />} />
      <Route path="tags" element={<TagManagement />} />
      <Route path="login" element={<Navigate to="/admin" replace />} />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}
