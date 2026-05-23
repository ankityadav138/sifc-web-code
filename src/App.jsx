import { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';

import AppLayout from './navigation/AppLayout';
import ProtectedRoute from './navigation/ProtectedRoute';

import LoginScreen from './screens/auth/LoginScreen';
import DashboardScreen from './screens/dashboard/DashboardScreen';
import AttendanceScreen from './screens/attendance/AttendanceScreen';
import CallsScreen from './screens/calls/CallsScreen';
import DSRScreen from './screens/dsr/DSRScreen';
import ManagerScreen from './screens/manager/ManagerScreen';
import ProfileScreen from './screens/profile/ProfileScreen';
import ReportsScreen from './screens/reports/ReportsScreen';
import TelecallerScreen from './screens/telecallers/TelecallerScreen';

import useAuthStore from './store/auth.store';

function App() {
  const loadAuth = useAuthStore((s) => s.loadAuth);

  useEffect(() => {
    loadAuth();
  }, [loadAuth]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginScreen />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardScreen />} />
            <Route path="/attendance" element={<AttendanceScreen />} />
            <Route path="/calls" element={<CallsScreen />} />
            <Route path="/dsr" element={<DSRScreen />} />
            <Route path="/reports" element={<ReportsScreen />} />
            <Route path="/manager" element={<ManagerScreen />} />
            <Route path="/telecallers" element={<TelecallerScreen />} />
            <Route path="/profile" element={<ProfileScreen />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
