import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDados } from '../../dados/contexto';

export function GerenciarCursos() {
  const { cursos, excluirCurso } = useDados();
  const [busca, setBusca] = useState('');
  const [status, setStatus] = useState('todos');
  const [excluindo, setExcluindo] = useState(null);
  const [feedback, setFeedback] = useState('');

  const filtrados = cursos.filter((curso) => {
    const termo = busca.trim().toLowerCase();
    const combinaBusca =
      curso.nome.toLowerCase().includes(termo) ||
      curso.nomeCompleto.toLowerCase().includes(termo);
    const combinaStatus = status === 'todos' || curso.status === status;
    return combinaBusca && combinaStatus;
  });

  async function confirmarExclusao() {
    try {
      await excluirCurso(excluindo.slug);
      setFeedback(`Curso “${excluindo.nome}” excluído do portal, do quiz e do comparador.`);
    } catch (erro) {
      setFeedback(erro.message);
    }
    setExcluindo(null);
  }

  return (
    <>
      <div className="admin-cabecalho">
        <h1>Gerenciar Cursos</h1>
        <div className="admin-cabecalho-acoes">
          <Link className="admin-btn-primario" to="/admin/cursos/novo">+ Novo curso</Link>
        </div>
      </div>

      {feedback && <p className="sucesso-form admin-feedback">{feedback}</p>}

      <div className="admin-filtros">
        <div className="campo">
          <label htmlFor="busca-curso-admin">Buscar curso</label>
          <input
            id="busca-curso-admin"
            type="search"
            placeholder="Ex.: Enfermagem"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <div className="campo">
          <label htmlFor="status-curso-admin">Status</label>
          <select id="status-curso-admin" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="todos">Todos</option>
            <option value="publicado">Publicado</option>
            <option value="rascunho">Rascunho</option>
          </select>
        </div>
      </div>

      {filtrados.length === 0 ? (
        <p className="admin-vazio">Nenhum curso encontrado com esse filtro.</p>
      ) : (
        <div className="tabela-wrapper">
          <table className="tabela">
            <thead>
              <tr>
                <th scope="col">Curso</th>
                <th scope="col">Eixo</th>
                <th scope="col">Período</th>
                <th scope="col">Status</th>
                <th scope="col">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((curso) => (
                <tr key={curso.slug}>
                  <td>{curso.nome}</td>
                  <td>{curso.eixo || '—'}</td>
                  <td>{curso.periodo}</td>
                  <td>
                    <span className={curso.status === 'publicado' ? 'badge badge-sucesso' : 'badge badge-alerta'}>
                      {curso.status === 'publicado' ? 'Publicado' : 'Rascunho'}
                    </span>
                  </td>
                  <td>
                    <div className="admin-acoes">
                      <Link className="admin-link-acao" to={`/admin/cursos/${curso.slug}/editar`}>
                        Editar
                      </Link>
                      <button
                        type="button"
                        className="admin-link-acao perigo"
                        onClick={() => setExcluindo(curso)}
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
        Curso em rascunho sai das telas públicas (lista, quiz, comparador e
        simulador) até ser publicado de novo.
      </p>

      {excluindo && (
        <div className="admin-modal-fundo" role="dialog" aria-modal="true" aria-labelledby="excluir-curso-titulo">
          <div className="admin-modal">
            <h2 id="excluir-curso-titulo">Excluir o curso “{excluindo.nome}”?</h2>
            <p>
              O curso sairá do portal, do quiz e do comparador. Essa ação não
              pode ser desfeita.
            </p>
            <div className="admin-modal-acoes">
              <button type="button" className="admin-btn-secundario" onClick={() => setExcluindo(null)}>
                Cancelar
              </button>
              <button type="button" className="admin-btn-perigo" onClick={confirmarExclusao}>
                Excluir curso
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
