import { Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Placeholder from './pages/Placeholder.jsx';
import AppLayout from './components/AppLayout.jsx';
import ProtectedRoute, { PublicOnlyRoute } from './components/ProtectedRoute.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
      <Route path="/register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />

      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Placeholder title="Dashboard" phase="Phase 7" />} />
        <Route path="/upload" element={<Placeholder title="Upload Logs" phase="Phase 3" />} />
        <Route path="/logs" element={<Placeholder title="Log Explorer" phase="Phase 3" />} />
        <Route path="/investigate" element={<Placeholder title="AI Investigation" phase="Phase 5" />} />
        <Route path="/history" element={<Placeholder title="Investigation History" phase="Phase 7" />} />
        <Route path="/reports" element={<Placeholder title="Reports" phase="Phase 7" />} />
        <Route path="/settings" element={<Placeholder title="Profile & Settings" phase="Phase 7" />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
