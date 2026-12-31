import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  MessageSquareWarning,
} from 'lucide-react';
import { Logo } from '../../componentes/Logo/logo';
import '../paginas.css';
import './DashboardAdmin.css';

// Números ilustrativos de demonstração (sem backend). Aprovar/recusar
// mexe só no estado local desta tela.
const recomendados = [
  { rotulo: 'DS M-Tec-PI', valor: 420 },
  { rotulo: 'DS AMS', valor: 310 },
  { rotulo: 'Mecatrônica', valor: 220 },
  { rotulo: 'Enfermagem', valor: 160 },
  { rotulo: 'Outros', valor: 130 },
];

const eixos = [
  { rotulo: 'Ensino Médio e Integrados', percentual: 55 },
  { rotulo: 'Técnicos Noturnos', percentual: 35 },
  { rotulo: 'Ofertas Alternadas', percentual: 10 },
];

const depoimentosIniciais = [
  {
    id: 1,
    autor: '[Aluno 1]',
    curso: 'Enfermagem',
    texto: 'Os estágios supervisionados fazem toda a diferença. (exemplo fictício)',
  },
  {
    id: 2,
    autor: '[Aluna 2]',
    curso: 'Administração',
    texto: 'Consegui estágio no 2º módulo. (exemplo fictício)',
  },
];

export function DashboardAdmin() {
  const [pendentes, setPendentes] = useState(depoimentosIniciais);
  const [feedback, setFeedback] = useState('');
  const [menuAberto, setMenuAberto] = useState(false);

  const maiorValor = Math.max(...recomendados.map((item) => item.valor));

  function moderar(depoimento, acao) {
    setPendentes((anteriores) =>
      anteriores.filter((item) => item.id !== depoimento.id),
    );
    setFeedback(
      acao === 'aprovado'
        ? `Depoimento de ${depoimento.autor} aprovado e publicado.`
        : `Depoimento de ${depoimento.autor} recusado e removido da fila.`,
    );
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-topo">
          <div className="admin-sidebar-logo">
            <Logo />
          </div>
          <button
            type="button"
            className="admin-hamburguer"
            aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuAberto}
            onClick={() => setMenuAberto((aberto) => !aberto)}
          >
            {menuAberto ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
        <nav className={`admin-menu${menuAberto ? ' aberto' : ''}`}>
          <a href="#dashboard" className="ativo">
            <LayoutDashboard size={20} /> Dashboard
          </a>
          <Link to="/cursos">
            <BookOpen size={20} /> Gerenciar Cursos
          </Link>
          <Link to="/quiz">
            <HelpCircle size={20} /> Perguntas do Quiz
          </Link>
          <a href="#depoimentos">
            <MessageSquareWarning size={20} /> Moderar Depoimentos
            {pendentes.length > 0 && (
              <span className="admin-contador">{pendentes.length}</span>
            )}
          </a>
          <Link to="/">
            <LogOut size={20} /> Sair
          </Link>
        </nav>
      </aside>

      <main className="admin-conteudo" id="dashboard">
        <h1>Dashboard</h1>

        <div className="admin-stats">
          <article className="card">
            <p className="admin-stat-rotulo">Testes Realizados</p>
            <p className="admin-stat-valor">1.240</p>
          </article>
          <article className="card">
            <p className="admin-stat-rotulo">Curso Top #1</p>
            <p className="admin-stat-valor admin-stat-texto">
              DS (M-Tec-PI)
            </p>
          </article>
          <article className="card">
            <p className="admin-stat-rotulo">Depoimentos Pendentes</p>
            <p className="admin-stat-valor">{pendentes.length}</p>
          </article>
        </div>

        <div className="admin-graficos">
          <section className="card">
            <h2>
              <BarChart3 size={20} /> Cursos mais recomendados no mês
            </h2>
            <div className="admin-barras">
              {recomendados.map((item) => (
                <div key={item.rotulo} className="admin-barra-coluna">
                  <span className="admin-barra-valor">{item.valor}</span>
                  <div
                    className="admin-barra"
                    style={{ height: `${(item.valor / maiorValor) * 100}%` }}
                  />
                  <span className="admin-barra-rotulo">{item.rotulo}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <h2>Interesse por Modalidade</h2>
            <ul className="admin-eixos">
              {eixos.map((eixo) => (
                <li key={eixo.rotulo}>
                  <div className="admin-eixo-topo">
                    <span>{eixo.rotulo}</span>
                    <strong>{eixo.percentual}%</strong>
                  </div>
                  <div className="admin-eixo-trilha">
                    <div
                      className="admin-eixo-barra"
                      style={{ width: `${eixo.percentual}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section id="depoimentos" className="admin-depoimentos">
          <h2>Depoimentos Aguardando Aprovação</h2>

          {feedback && <p className="sucesso-form admin-feedback">{feedback}</p>}

          {pendentes.length === 0 ? (
            <p className="admin-vazio">
              Nenhum depoimento aguardando aprovação. Fila zerada! 🎉
            </p>
          ) : (
            <div className="tabela-wrapper">
              <table className="tabela">
                <thead>
                  <tr>
                    <th scope="col">Autor</th>
                    <th scope="col">Curso</th>
                    <th scope="col">Depoimento</th>
                    <th scope="col">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {pendentes.map((depoimento) => (
                    <tr key={depoimento.id}>
                      <td>{depoimento.autor}</td>
                      <td>{depoimento.curso}</td>
                      <td>“{depoimento.texto}”</td>
                      <td>
                        <div className="admin-acoes">
                          <button
                            type="button"
                            className="admin-btn-aprovar"
                            onClick={() => moderar(depoimento, 'aprovado')}
                          >
                            Aprovar
                          </button>
                          <button
                            type="button"
                            className="admin-btn-recusar"
                            onClick={() => moderar(depoimento, 'recusado')}
                          >
                            Recusar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="aviso">
            Moderação apenas nesta tela (estado local), sem backend por
            enquanto.
          </p>
        </section>
      </main>
    </div>
  );
}
