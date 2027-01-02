import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDados } from '../../dados/contexto';

export function PerguntasQuiz() {
  const { perguntas, moverPergunta, excluirPergunta } = useDados();
  const [busca, setBusca] = useState('');
  const [excluindo, setExcluindo] = useState(null);
  const [feedback, setFeedback] = useState('');

  const ordenadas = [...perguntas].sort((a, b) => a.ordem - b.ordem);
  const filtradas = ordenadas.filter((p) =>
    p.texto.toLowerCase().includes(busca.trim().toLowerCase()),
  );

  return (
    <>
      <div className="admin-cabecalho">
        <h1>Perguntas do Quiz</h1>
        <div className="admin-cabecalho-acoes">
          <Link className="admin-btn-primario" to="/admin/perguntas/nova">+ Nova pergunta</Link>
        </div>
      </div>

      {feedback && <p className="sucesso-form admin-feedback">{feedback}</p>}

      <div className="admin-filtros">
        <div className="campo">
          <label htmlFor="busca-pergunta">Buscar pergunta</label>
          <input
            id="busca-pergunta"
            type="search"
            placeholder="Ex.: matéria"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
      </div>

      {filtradas.length === 0 ? (
        <p className="admin-vazio">Nenhuma pergunta encontrada.</p>
      ) : (
        <div className="tabela-wrapper">
          <table className="tabela">
            <thead>
              <tr>
                <th scope="col">Ordem</th>
                <th scope="col">Pergunta</th>
                <th scope="col">Status</th>
                <th scope="col">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtradas.map((pergunta) => (
                <tr key={pergunta.id}>
                  <td>
                    <span className="admin-ordem">
                      <button
                        type="button"
                        aria-label={`Mover pergunta ${pergunta.ordem} para cima`}
                        disabled={pergunta.ordem === 1}
                        onClick={async () => { try { await moverPergunta(pergunta.id, -1); } catch (erro) { setFeedback(erro.message); } }}
                      >
                        ↑
                      </button>
                      {pergunta.ordem}
                      <button
                        type="button"
                        aria-label={`Mover pergunta ${pergunta.ordem} para baixo`}
                        disabled={pergunta.ordem === ordenadas.length}
                        onClick={async () => { try { await moverPergunta(pergunta.id, 1); } catch (erro) { setFeedback(erro.message); } }}
                      >
                        ↓
                      </button>
                    </span>
                  </td>
                  <td>{pergunta.texto}</td>
                  <td>
                    <span className={pergunta.status === 'ativa' ? 'badge badge-sucesso' : 'badge badge-neutro'}>
                      {pergunta.status === 'ativa' ? 'Ativa' : 'Inativa'}
                    </span>
                  </td>
                  <td>
                    <div className="admin-acoes">
                      <Link className="admin-link-acao" to={`/admin/perguntas/${pergunta.id}/editar`}>
                        Editar
                      </Link>
                      <button
                        type="button"
                        className="admin-link-acao perigo"
                        onClick={() => setExcluindo(pergunta)}
                      >
                        Excluir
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
        A ordem e o status valem direto no quiz público: pergunta inativa
        não aparece para quem faz o teste.
      </p>

      {excluindo && (
        <div className="admin-modal-fundo" role="dialog" aria-modal="true" aria-labelledby="excluir-pergunta-titulo">
          <div className="admin-modal">
            <h2 id="excluir-pergunta-titulo">Excluir esta pergunta?</h2>
            <p>“{excluindo.texto}” sairá do quiz. Essa ação não pode ser desfeita.</p>
            <div className="admin-modal-acoes">
              <button type="button" className="admin-btn-secundario" onClick={() => setExcluindo(null)}>
                Cancelar
              </button>
              <button
                type="button"
                className="admin-btn-perigo"
                onClick={async () => {
                  try {
                    await excluirPergunta(excluindo.id);
                    setFeedback('Pergunta excluída do quiz.');
                  } catch (erro) {
                    setFeedback(erro.message);
                  }
                  setExcluindo(null);
                }}
              >
                Excluir pergunta
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
