import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import ConsultorPage from './pages/ConsultorPage';
import ClientePage from './pages/ClientePage';
import AdminPage from './pages/AdminPage';
import RelatorioPage from './pages/RelatorioPage';
import ExecutarPage from './pages/ExecutarPage';

function AppLayout() {
  const location = useLocation();
  const hideSidebar = location.pathname.startsWith('/cliente/');

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {!hideSidebar && <Sidebar />}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <Routes>
          <Route path="/" element={<Navigate to="/consultor" replace />} />
          <Route path="/consultor" element={<ConsultorPage />} />
          <Route path="/cliente/:projectId" element={<ClientePage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/relatorio/:id" element={<RelatorioPage />} />
          <Route path="/relatorio" element={<RelatorioPage />} />
          <Route path="/executar" element={<ExecutarPage />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}
