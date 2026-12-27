import { Link } from 'react-router-dom';
import './BotaoVermelho.css';

export function BotaoVermelho({ children, to, onClick, type = 'button', disabled = false }) {
  // Se você passar um link (to="/quiz"), ele vira uma navegação de página
  if (to) {
    return (
      <Link to={to} className="btn-etec">
        {children}
      </Link>
    );
  }

  // Se não passar link, ele funciona como um botão normal (ex: enviar formulário)
  return (
    <button type={type} onClick={onClick} disabled={disabled} className="btn-etec">
      {children}
    </button>
  );
}
