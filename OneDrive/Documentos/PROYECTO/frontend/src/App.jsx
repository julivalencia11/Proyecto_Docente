import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { PrivateRoute } from './components/PrivateRoute';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Convocatorias from './pages/Convocatorias';
import Aspirantes from './pages/Aspirantes';
import PostulacionDetail from './pages/PostulacionDetail';
import Ranking from './pages/Ranking';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public */}
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected — shared layout */}
        <Route path="/" element={<PrivateRoute><MainLayout /></PrivateRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />

          {/* Both roles */}
          <Route path="dashboard"     element={<Dashboard />} />
          <Route path="convocatorias" element={<Convocatorias />} />

          {/* Aspirante: view/edit own application */}
          <Route path="postulacion/:id" element={<PostulacionDetail />} />

          {/* Admin only */}
          <Route path="aspirantes" element={
            <PrivateRoute requireRole="ADMIN"><Aspirantes /></PrivateRoute>
          } />
          <Route path="ranking" element={
            <PrivateRoute requireRole="ADMIN"><Ranking /></PrivateRoute>
          } />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
