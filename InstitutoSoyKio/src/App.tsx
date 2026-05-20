import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SesionProvider } from './context/SesionContext';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import ProgramasPage from './pages/ProgramasPage';
import CursosDisponiblesPage from './pages/CursosDisponiblesPage';
import EncuestaPage from './pages/EncuestaPage';
import ConfirmarMatriculaPage from './pages/ConfirmarMatriculaPage';
import PagoPage from './pages/PagoPage';
import PagoExitoPage from './pages/PagoExitoPage';
import PagoErrorPage from './pages/PagoErrorPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <SesionProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/programas" element={<ProgramasPage />} />
            <Route path="/cursos-disponibles" element={<CursosDisponiblesPage />} />
            <Route path="/encuesta" element={<EncuestaPage />} />
            <Route path="/confirmar-matricula" element={<ConfirmarMatriculaPage />} />
            <Route path="/pago" element={<PagoPage />} />
            <Route path="/pago/exito" element={<PagoExitoPage />} />
            <Route path="/pago/error" element={<PagoErrorPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SesionProvider>
  );
}

export default App;
