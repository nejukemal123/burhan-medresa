import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { useAuth } from './context/AuthContext';
import Attendance from './pages/Attendance';
import Exams from './pages/Exams';
import Kitabs from './pages/Kitabs';
import Login from './pages/Login';
import Shura from './pages/Shura';
import Students from './pages/Students';
import Summer from './pages/Summer';

function Private({ children }) {
  const { isAuthed } = useAuth();
  if (!isAuthed) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const { isAuthed } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={isAuthed ? <Navigate to="/attendance" replace /> : <Login />} />
      <Route
        path="/"
        element={
          <Private>
            <Layout />
          </Private>
        }
      >
        <Route index element={<Navigate to="/attendance" replace />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="students" element={<Students />} />
        <Route path="kitabs" element={<Kitabs />} />
        <Route path="summer" element={<Summer />} />
        <Route path="exams" element={<Exams />} />
        <Route path="shura" element={<Shura />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
