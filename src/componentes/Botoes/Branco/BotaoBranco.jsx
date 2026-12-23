import { Link } from 'react-router-dom';
import './BotaoBranco.css';

export function BotaoBranco({ children, to, onClick, type = 'button' }) {
  if (to) {
    return (
      <Link to={to} className="btn-secundario">
        {children}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className="btn-secundario">
      {children}
    </button>
  );
}
