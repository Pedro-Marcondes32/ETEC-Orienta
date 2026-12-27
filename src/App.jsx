import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Home } from './pages/home/Home';
import { Cursos } from './pages/Cursos/Cursos';
import { CursoDetalhe } from './pages/CursoDetalhe/CursoDetalhe';
import { Quiz } from './pages/Quiz/Quiz';
import { Comparador } from './pages/Comparador/Comparador';
import { Simulador } from './pages/Simulador/Simulador';
import { Login } from './pages/LoginAdmin/LoginAdmin';
import { DashboardAdmin } from './pages/DashboardAdmin/DashboardAdmin';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cursos" element={<Cursos />} />
        <Route path="/cursos/:slug" element={<CursoDetalhe />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/comparador" element={<Comparador />} />
        <Route path="/simulador" element={<Simulador />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<DashboardAdmin />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
