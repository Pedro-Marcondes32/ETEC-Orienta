import { GraduationCap } from 'lucide-react';
import { instituicao } from '../../dados/cursos';
import './Rodape.css';

export function Rodape() {
  return (
    <footer className="footer">
      <div className="footer-conteudo">
        <div className="footer-logo">
          <GraduationCap size={24} color="#FFFFFF" />
          <span>ETEC Orienta</span>
        </div>
        <p>
          {instituicao.nome} · {instituicao.mantenedora}
        </p>
        <p>
          Sede: {instituicao.enderecoSede} · {instituicao.telefones} ·{' '}
          {instituicao.site}
        </p>
        <p className="footer-aviso">
          Projeto acadêmico, sem vínculo oficial. Confirme as informações no
          edital do Vestibulinho.
        </p>
      </div>
    </footer>
  );
}
