import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDados } from '../../dados/contexto';

const ABAS = [
  { id: 'pendente', rotulo: 'Pendentes' },
  { id: 'aprovado', rotulo: 'Aprovados' },
  { id: 'recusado', rotulo: 'Recusados' },
];

const BADGES = {
  pendente: 'badge badge-alerta',
  aprovado: 'badge badge-sucesso',
  recusado: 'badge badge-perigo',
};
const ROTULOS = { pendente: 'Pendente', aprovado: 'Aprovado', recusado: 'Recusado' };

export function ModerarDepoimentos() {
  const { cursos, depoimentos, salvarDepoimento } = useDados();
  const [aba, setAba] = useState('pendente');
  const [feedback, setFeedback] = useState('');

  const nomeCurso = (slug) => cursos.find((c) => c.slug === slug)?.nome ?? slug;
  const contagem = (status) => depoimentos.filter((d) => d.status === status).length;
  const lista = depoimentos.filter((d) => d.status === aba);

  async function moderar(depoimento, status) {
    try {
      await salvarDepoimento({ ...depoimento, status });
      setFeedback(
        status === 'aprovado'
          ? `Depoimento de ${depoimento.autor} aprovado e publicado na página do curso.`
          : `Depoimento de ${depoimento.autor} recusado.`,
      );
    } catch (erro) {
      setFeedback(erro.message);
    }
  }

  return (
    <>
      <h1>Moderar Depoimentos</h1>

      <div className="admin-abas" role="tablist">
        {ABAS.map(({ id, rotulo }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={aba === id}
            className={aba === id ? 'admin-aba ativa' : 'admin-aba'}
            onClick={() => setAba(id)}
          >
            {rotulo} ({contagem(id)})
          </button>
        ))}
      </div>

      {feedback && <p className="sucesso-form admin-feedback">{feedback}</p>}

      {lista.length === 0 ? (
        <p className="admin-vazio">Nenhum depoimento nesta aba.</p>
      ) : (
        <div className="admin-depoimento-cards">
          {lista.map((depoimento) => (
            <article key={depoimento.id} className="card">
              <div className="admin-depoimento-topo">
                <strong>{depoimento.autor}</strong>
                <span>{nomeCurso(depoimento.cursoSlug)}</span>
                <span className={BADGES[depoimento.status]}>{ROTULOS[depoimento.status]}</span>
              </div>
              <p className="admin-depoimento-texto">“{depoimento.texto}”</p>
              {depoimento.status === 'recusado' && depoimento.motivoRecusa && (
                <p className="aviso">Motivo da recusa: {depoimento.motivoRecusa}</p>
              )}
              <div className="admin-acoes">
                {depoimento.status !== 'aprovado' && (
                  <button type="button" className="admin-btn-aprovar" onClick={() => moderar(depoimento, 'aprovado')}>
                    Aprovar
                  </button>
                )}
                {depoimento.status !== 'recusado' && (
                  <button type="button" className="admin-btn-recusar" onClick={() => moderar(depoimento, 'recusado')}>
                    Recusar
                  </button>
                )}
                <Link className="admin-btn-secundario" to={`/admin/depoimentos/${depoimento.id}`}>
                  Ver e editar
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="aviso">
        Depoimento aprovado aparece na aba de depoimentos da página pública
        do curso. Depoimentos enviados pelo site entram como pendentes.
      </p>
    </>
  );
}
