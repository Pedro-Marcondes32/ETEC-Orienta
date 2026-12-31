import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useDados } from '../../dados/contexto';
import { novoId } from '../../dados/util';

const LETRAS = 'ABCDEFGH';

// Curso principal de uma alternativa = o que recebe mais pontos.
// Pontuações secundárias existentes são preservadas ao salvar.
function principalDe(opcao) {
  const entradas = Object.entries(opcao.pontos ?? {});
  if (entradas.length === 0) return { slug: '', peso: 1 };
  const [slug, peso] = entradas.sort((a, b) => b[1] - a[1])[0];
  return { slug, peso };
}

export function EditarPergunta() {
  const { id } = useParams();
  const { cursos, perguntas, salvarPergunta } = useDados();
  const navigate = useNavigate();
  const existente = id ? perguntas.find((p) => p.id === id) : null;

  const [texto, setTexto] = useState(existente?.texto ?? '');
  const [ordem, setOrdem] = useState(existente?.ordem ?? perguntas.length + 1);
  const [status, setStatus] = useState(existente?.status ?? 'ativa');
  const [alternativas, setAlternativas] = useState(() =>
    (existente?.opcoes ?? [
      { texto: '', pontos: {} },
      { texto: '', pontos: {} },
      { texto: '', pontos: {} },
      { texto: '', pontos: {} },
    ]).map((opcao) => {
      const principal = principalDe(opcao);
      return {
        texto: opcao.texto,
        slug: principal.slug || cursos[0]?.slug || '',
        peso: principal.peso,
        pontosOriginais: opcao.pontos ?? {},
        slugOriginal: principal.slug,
      };
    }),
  );
  const [erro, setErro] = useState('');

  if (id && !existente) return <Navigate to="/admin/perguntas" replace />;

  function atualizar(indice, nome, valor) {
    setAlternativas((lista) =>
      lista.map((alt, i) => (i === indice ? { ...alt, [nome]: valor } : alt)),
    );
  }

  function salvar(evento) {
    evento.preventDefault();
    const validas = alternativas.filter((alt) => alt.texto.trim());
    if (!texto.trim()) {
      setErro('Informe o enunciado da pergunta.');
      return;
    }
    if (validas.length < 2) {
      setErro('A pergunta precisa de pelo menos 2 alternativas preenchidas.');
      return;
    }
    const pergunta = {
      id: existente?.id ?? novoId('pergunta'),
      texto: texto.trim(),
      ordem: Math.max(1, Number(ordem) || perguntas.length + 1),
      status,
      opcoes: validas.map((alt) => {
        const pontos = { ...alt.pontosOriginais };
        if (alt.slugOriginal && alt.slugOriginal !== alt.slug) {
          delete pontos[alt.slugOriginal];
        }
        if (alt.slug) pontos[alt.slug] = Number(alt.peso) || 1;
        return { texto: alt.texto.trim(), pontos };
      }),
    };
    // Reposiciona na ordem pedida, renumerando as demais.
    const outras = perguntas
      .filter((p) => p.id !== pergunta.id)
      .sort((a, b) => a.ordem - b.ordem);
    outras.splice(Math.min(pergunta.ordem - 1, outras.length), 0, pergunta);
    outras.forEach((p, indice) => salvarPergunta({ ...p, ordem: indice + 1 }));
    navigate('/admin/perguntas');
  }

  return (
    <form onSubmit={salvar}>
      <div className="admin-cabecalho">
        <h1>{existente ? 'Editar Pergunta' : 'Nova Pergunta'}</h1>
        <div className="admin-cabecalho-acoes">
          <Link className="admin-btn-secundario" to="/admin/perguntas">Cancelar</Link>
          <button type="submit" className="admin-btn-primario">Salvar pergunta</button>
        </div>
      </div>

      {erro && <p className="erro-form admin-feedback">{erro}</p>}

      <div className="card admin-form">
        <div className="campo">
          <label htmlFor="pergunta-enunciado">Enunciado</label>
          <textarea
            id="pergunta-enunciado"
            rows={3}
            required
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
        </div>
        <div className="admin-form-grade">
          <div className="campo">
            <label htmlFor="pergunta-ordem">Ordem</label>
            <input
              id="pergunta-ordem"
              type="number"
              min="1"
              value={ordem}
              onChange={(e) => setOrdem(e.target.value)}
            />
          </div>
          <div className="campo">
            <label htmlFor="pergunta-status">Status</label>
            <select id="pergunta-status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="ativa">Ativa</option>
              <option value="inativa">Inativa</option>
            </select>
          </div>
        </div>

        <h2>Alternativas e pontuação</h2>
        {alternativas.map((alt, indice) => (
          <div className="admin-alternativa-linha" key={indice}>
            <div className="campo">
              <label htmlFor={`alternativa-${indice}`}>Alternativa {LETRAS[indice]}</label>
              <input
                id={`alternativa-${indice}`}
                value={alt.texto}
                onChange={(e) => atualizar(indice, 'texto', e.target.value)}
              />
            </div>
            <div className="campo">
              <label htmlFor={`pontua-${indice}`}>Pontua para</label>
              <select
                id={`pontua-${indice}`}
                value={alt.slug}
                onChange={(e) => atualizar(indice, 'slug', e.target.value)}
              >
                {cursos.map((curso) => (
                  <option key={curso.slug} value={curso.slug}>{curso.nome}</option>
                ))}
              </select>
            </div>
            <div className="campo">
              <label htmlFor={`peso-${indice}`}>Peso</label>
              <input
                id={`peso-${indice}`}
                type="number"
                min="0"
                max="10"
                step="1"
                value={alt.peso}
                onChange={(e) => atualizar(indice, 'peso', e.target.value)}
              />
            </div>
            <button
              type="button"
              className="admin-link-acao perigo"
              disabled={alternativas.length <= 2}
              onClick={() => setAlternativas((lista) => lista.filter((_, i) => i !== indice))}
            >
              Remover
            </button>
          </div>
        ))}
        <div>
          <button
            type="button"
            className="admin-btn-secundario"
            onClick={() =>
              setAlternativas((lista) => [
                ...lista,
                { texto: '', slug: cursos[0]?.slug ?? '', peso: 1, pontosOriginais: {}, slugOriginal: '' },
              ])
            }
          >
            + Alternativa
          </button>
        </div>
        <p className="aviso">
          O peso soma pontos para o curso escolhido quando a alternativa é
          marcada no quiz. Pergunta inativa sai do teste público.
        </p>
      </div>
    </form>
  );
}
