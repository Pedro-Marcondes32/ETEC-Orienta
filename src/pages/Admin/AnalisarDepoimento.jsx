import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useDados } from '../../dados/contexto';

export function AnalisarDepoimento() {
  const { id } = useParams();
  const { cursos, depoimentos, salvarDepoimento } = useDados();
  const navigate = useNavigate();
  const depoimento = depoimentos.find((d) => String(d.id) === id);

  const [autor, setAutor] = useState(depoimento?.autor ?? '');
  const [cursoSlug, setCursoSlug] = useState(depoimento?.cursoSlug ?? '');
  const [texto, setTexto] = useState(depoimento?.texto ?? '');
  const [motivoRecusa, setMotivoRecusa] = useState(depoimento?.motivoRecusa ?? '');
  const [feedback, setFeedback] = useState('');

  if (!depoimento) return <Navigate to="/admin/depoimentos" replace />;

  const enviadoEm = depoimento.enviadoEm
    ? depoimento.enviadoEm.slice(0, 10).split('-').reverse().join('/')
    : '—';

  async function salvar(status) {
    try {
      await salvarDepoimento({
        ...depoimento,
        autor: autor.trim() || depoimento.autor,
        cursoSlug,
        texto: texto.trim() || depoimento.texto,
        motivoRecusa: status === 'recusado' ? motivoRecusa.trim() : depoimento.motivoRecusa,
        status: status ?? depoimento.status,
      });
      if (status) {
        navigate('/admin/depoimentos');
      } else {
        setFeedback('Edição salva.');
      }
    } catch (erro) {
      setFeedback(erro.message);
    }
  }

  return (
    <>
      <div className="admin-cabecalho">
        <h1>Analisar Depoimento</h1>
        <div className="admin-cabecalho-acoes">
          <Link className="admin-btn-secundario" to="/admin/depoimentos">← Voltar à fila</Link>
        </div>
      </div>

      {feedback && <p className="sucesso-form admin-feedback">{feedback}</p>}

      <div className="card admin-form">
        <div className="admin-form-grade">
          <div className="campo">
            <label htmlFor="dep-autor">Autor</label>
            <input id="dep-autor" value={autor} onChange={(e) => setAutor(e.target.value)} />
          </div>
          <div className="campo">
            <label htmlFor="dep-curso">Curso</label>
            <select id="dep-curso" value={cursoSlug} onChange={(e) => setCursoSlug(e.target.value)}>
              {cursos.map((curso) => (
                <option key={curso.slug} value={curso.slug}>{curso.nome}</option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label htmlFor="dep-enviado">Enviado em</label>
            <input id="dep-enviado" value={enviadoEm} readOnly />
          </div>
        </div>
        <div className="campo">
          <label htmlFor="dep-texto">Texto do depoimento</label>
          <textarea id="dep-texto" rows={5} value={texto} onChange={(e) => setTexto(e.target.value)} />
        </div>
        <div className="campo">
          <label htmlFor="dep-motivo">Motivo da recusa (se recusar)</label>
          <input
            id="dep-motivo"
            placeholder="Ex.: texto ofensivo, fora do tema..."
            value={motivoRecusa}
            onChange={(e) => setMotivoRecusa(e.target.value)}
          />
        </div>
        <div className="admin-acoes">
          <button type="button" className="admin-btn-aprovar" onClick={() => salvar('aprovado')}>
            Aprovar e publicar
          </button>
          <button type="button" className="admin-btn-recusar" onClick={() => salvar('recusado')}>
            Recusar
          </button>
          <button type="button" className="admin-btn-secundario" onClick={() => salvar(null)}>
            Salvar edição
          </button>
        </div>
        <p className="aviso">
          Status atual: {depoimento.status}. Aprovar publica o depoimento na
          página pública do curso.
        </p>
      </div>
    </>
  );
}
