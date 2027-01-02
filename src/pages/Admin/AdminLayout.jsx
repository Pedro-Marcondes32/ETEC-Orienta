import { useState } from 'react';
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ClipboardList,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareWarning,
  X,
} from 'lucide-react';
import { Logo } from '../../componentes/Logo/logo';
import { useDados } from '../../dados/contexto';
import '../paginas.css';
import '../DashboardAdmin/DashboardAdmin.css';
import './Admin.css';

export function AdminLayout() {
  const { depoimentosPendentes, administrador, sair } = useDados();
  const [menuAberto, setMenuAberto] = useState(false);
  const [confirmandoSaida, setConfirmandoSaida] = useState(false);
  const navigate = useNavigate();

  // Painel só com login de administrador (token válido na API).
  if (!administrador) return <Navigate to="/login" replace />;

  const itens = [
    { para: '/admin', rotulo: 'Dashboard', Icone: LayoutDashboard, fim: true },
    { para: '/admin/relatorio', rotulo: 'Relatório de Testes', Icone: ClipboardList },
    { para: '/admin/cursos', rotulo: 'Gerenciar Cursos', Icone: BookOpen },
    { para: '/admin/perguntas', rotulo: 'Perguntas do Quiz', Icone: HelpCircle },
    {
      para: '/admin/depoimentos',
      rotulo: 'Moderar Depoimentos',
      Icone: MessageSquareWarning,
      contador: depoimentosPendentes.length,
    },
  ];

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
          {itens.map(({ para, rotulo, Icone, fim, contador }) => (
            <NavLink
              key={para}
              to={para}
              end={fim}
              className={({ isActive }) => (isActive ? 'ativo' : '')}
              onClick={() => setMenuAberto(false)}
            >
              <Icone size={20} /> {rotulo}
              {contador > 0 && <span className="admin-contador">{contador}</span>}
            </NavLink>
          ))}
          <a
            href="#sair"
            onClick={(evento) => {
              evento.preventDefault();
              setMenuAberto(false);
              setConfirmandoSaida(true);
            }}
          >
            <LogOut size={20} /> Sair
          </a>
        </nav>
      </aside>

      <main className="admin-conteudo">
        <Outlet />
      </main>

      {confirmandoSaida && (
        <div className="admin-modal-fundo" role="dialog" aria-modal="true" aria-labelledby="sair-titulo">
          <div className="admin-modal">
            <h2 id="sair-titulo">Deseja sair do painel?</h2>
            <p>Alterações não salvas serão perdidas.</p>
            <div className="admin-modal-acoes">
              <button
                type="button"
                className="admin-btn-secundario"
                onClick={() => setConfirmandoSaida(false)}
              >
                Continuar no painel
              </button>
              <button
                type="button"
                className="admin-btn-perigo"
                onClick={() => { sair(); navigate('/login'); }}
              >
                Sair
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
