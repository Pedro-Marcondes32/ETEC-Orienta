import { Link, NavLink } from 'react-router-dom';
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
  return (
    <header className="navbar">
      <div className="navbar-conteudo">
        <Logo />

        <nav className="navbar-links">
          {links.map((link) => (
            <NavLink
              key={link.para}
              to={link.para}
              end={link.fim}
              className={({ isActive }) => (isActive ? 'ativo' : undefined)}
            >
              {link.rotulo}
            </NavLink>
          ))}
        </nav>

        <Link to="/login" className="btn-area-restrita">
          Área Restrita
        </Link>
      </div>
    </header>
  );
}
