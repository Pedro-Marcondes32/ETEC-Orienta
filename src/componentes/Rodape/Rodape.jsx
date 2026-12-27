import { GraduationCap } from 'lucide-react';
import './Rodape.css';

export function Rodape() {
  return (
    <footer className="footer">
      <div className="footer-conteudo">
        <div className="footer-logo">
          <GraduationCap size={24} color="#FFFFFF" />
          <span>ETEC Orienta</span>
        </div>
        <p>ETEC · Centro Paula Souza · Governo do Estado de São Paulo</p>
        <p className="footer-aviso">
          Projeto acadêmico, sem vínculo oficial. Confirme as informações no
          edital do Vestibulinho.
        </p>
      </div>
    </footer>
  );
}
