import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from '../Logo/logo';
import './Navbar.css';

const links = [
  { para: '/', rotulo: 'Início', fim: true },
  { para: '/cursos', rotulo: 'Cursos' },
  { para: '/quiz', rotulo: 'Quiz Vocacional' },
  { para: '/comparador', rotulo: 'Comparador' },
  { para: '/simulador', rotulo: 'Simulador de Nota' },
];

export function Navbar() {
  const [menuAberto, setMenuAberto] = useState(false);
  const fechar = () => setMenuAberto(false);

  return (
    <header className="navbar">
      <div className="navbar-conteudo">
        <Logo />

        <button
          type="button"
          className="navbar-hamburguer"
          aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuAberto}
          onClick={() => setMenuAberto((aberto) => !aberto)}
        >
          {menuAberto ? <X size={26} /> : <Menu size={26} />}
        </button>

        <div className={`navbar-menu${menuAberto ? ' aberto' : ''}`}>
          <nav className="navbar-links">
            {links.map((link) => (
              <NavLink
                key={link.para}
                to={link.para}
                end={link.fim}
                onClick={fechar}
                className={({ isActive }) => (isActive ? 'ativo' : undefined)}
              >
                {link.rotulo}
              </NavLink>
            ))}
          </nav>

          <Link to="/login" className="btn-area-restrita" onClick={fechar}>
            Área Restrita
          </Link>
        </div>
      </div>
    </header>
  );
}
