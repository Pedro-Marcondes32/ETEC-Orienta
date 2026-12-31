import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DadosProvider } from './dados/DadosContext';
import { Home } from './pages/home/Home';
import { Cursos } from './pages/Cursos/Cursos';
import { CursoDetalhe } from './pages/CursoDetalhe/CursoDetalhe';
import { Quiz } from './pages/Quiz/Quiz';
import { Comparador } from './pages/Comparador/Comparador';
import { Simulador } from './pages/Simulador/Simulador';
import { Login } from './pages/LoginAdmin/LoginAdmin';
import { AdminLayout } from './pages/Admin/AdminLayout';
import { DashboardAdmin } from './pages/DashboardAdmin/DashboardAdmin';
import { RelatorioTestes } from './pages/Admin/RelatorioTestes';
import { GerenciarCursos } from './pages/Admin/GerenciarCursos';
import { EditarCurso } from './pages/Admin/EditarCurso';
import { PerguntasQuiz } from './pages/Admin/PerguntasQuiz';
import { EditarPergunta } from './pages/Admin/EditarPergunta';
import { ModerarDepoimentos } from './pages/Admin/ModerarDepoimentos';
import { AnalisarDepoimento } from './pages/Admin/AnalisarDepoimento';

function App() {
  return (
    <DadosProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cursos" element={<Cursos />} />
          <Route path="/cursos/:slug" element={<CursoDetalhe />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/comparador" element={<Comparador />} />
          <Route path="/simulador" element={<Simulador />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<DashboardAdmin />} />
            <Route path="relatorio" element={<RelatorioTestes />} />
            <Route path="cursos" element={<GerenciarCursos />} />
            <Route path="cursos/novo" element={<EditarCurso />} />
            <Route path="cursos/:slug/editar" element={<EditarCurso />} />
            <Route path="perguntas" element={<PerguntasQuiz />} />
            <Route path="perguntas/nova" element={<EditarPergunta />} />
            <Route path="perguntas/:id/editar" element={<EditarPergunta />} />
            <Route path="depoimentos" element={<ModerarDepoimentos />} />
            <Route path="depoimentos/:id" element={<AnalisarDepoimento />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </DadosProvider>
  );
}

export default App;
