import { useRef, useState } from 'react';
import { Navbar } from '../../componentes/Navbar/Navbar';
import { Rodape } from '../../componentes/Rodape/Rodape';
import { BotaoVermelho } from '../../componentes/Botoes/Vermelho/BotaoVermelho';
import { BotaoBranco } from '../../componentes/Botoes/Branco/BotaoBranco';
import { calcularResultado } from '../../dados/quiz';
import { useDados } from '../../dados/contexto';
import '../paginas.css';
import './Quiz.css';

export function Quiz() {
  const { cursosPublicos, perguntasAtivas: perguntas, registrarTeste } = useDados();
  const registrado = useRef(false);
  const [atual, setAtual] = useState(0);
  const [respostas, setRespostas] = useState(Array(perguntas.length).fill(null));
  const [terminou, setTerminou] = useState(false);
  const [erroRegistro, setErroRegistro] = useState('');

  const pergunta = perguntas[atual];
  if (perguntas.length === 0) {
    return (
      <div className="pagina">
        <Navbar />
        <main className="pagina-conteudo">
          <h1>Quiz Vocacional</h1>
          <p className="pagina-subtitulo">O quiz está temporariamente indisponível.</p>
        </main>
        <Rodape />
      </div>
    );
  }
  const progresso = Math.round(((atual + 1) / perguntas.length) * 100);
  const selecionada = respostas[atual];

  function escolher(indiceOpcao) {
    setRespostas((anteriores) => {
      const novas = [...anteriores];
      novas[atual] = indiceOpcao;
      return novas;
    });
  }

  async function avancar() {
    if (atual === perguntas.length - 1) {
      if (!registrado.current) {
        registrado.current = true;
        const resultadoFinal = calcularResultado(
          respostas,
          cursosPublicos.filter((curso) => !curso.ofertaAlternada),
          perguntas,
        );
        try {
          await registrarTeste({
            cursoSlug: resultadoFinal[0].curso.slug,
            compatibilidade: resultadoFinal[0].compatibilidade,
            respostas: perguntas.map((pergunta, indice) => ({
              perguntaId: pergunta.id,
              alternativaId: pergunta.opcoes[respostas[indice]]?.id ?? null,
              ordem: indice + 1,
              pergunta: pergunta.texto,
              alternativa: pergunta.opcoes[respostas[indice]]?.texto ?? '',
            })),
          });
        } catch {
          setErroRegistro(
            'Seu resultado está aqui, mas não consegui registrar o teste no servidor.',
          );
        }
      }
      setTerminou(true);
    } else {
      setAtual(atual + 1);
    }
  }

  function refazer() {
    registrado.current = false;
    setRespostas(Array(perguntas.length).fill(null));
    setAtual(0);
    setTerminou(false);
  }

  if (terminou) {
    const resultado = calcularResultado(
      respostas,
      cursosPublicos.filter((curso) => !curso.ofertaAlternada),
      perguntas,
    );
    const [primeiro, ...outros] = resultado;

    return (
      <div className="pagina">
        <Navbar />
        <main className="pagina-conteudo">
          <section className="card quiz-resultado">
            {erroRegistro && <p className="erro-form">{erroRegistro}</p>}
            <span className="badge badge-sucesso quiz-compatibilidade">
              {primeiro.compatibilidade}% de Compatibilidade
            </span>
            <h1>{primeiro.curso.nome}</h1>
            <p className="pagina-subtitulo">{primeiro.curso.descricao}</p>
            <div className="quiz-resultado-acoes">
              <BotaoVermelho to={`/cursos/${primeiro.curso.slug}`}>
                Ver Detalhes do Curso
              </BotaoVermelho>
              <BotaoBranco to={`/comparador?a=${primeiro.curso.slug}`}>
                Comparar Curso
              </BotaoBranco>
            </div>
          </section>

          <h2 className="quiz-outras-titulo">Outras opções para o seu perfil</h2>
          <div className="grade-cards quiz-outras">
            {outros.slice(0, 2).map((item, indice) => (
              <article key={item.curso.slug} className="card">
                <p className="quiz-posicao">{indice + 2}º lugar</p>
                <h3>{item.curso.nome}</h3>
                <p className="quiz-outras-compat">
                  {item.compatibilidade}% de compatibilidade
                </p>
                <BotaoBranco to={`/cursos/${item.curso.slug}`}>
                  Ver detalhes
                </BotaoBranco>
              </article>
            ))}
          </div>

          <button type="button" className="btn-secundario quiz-refazer" onClick={refazer}>
            Refazer Teste
          </button>
        </main>
        <Rodape />
      </div>
    );
  }

  return (
    <div className="pagina">
      <Navbar />
      <main className="pagina-conteudo quiz-conteudo">
        <p className="quiz-progresso-texto">
          Pergunta {atual + 1} de {perguntas.length} ({progresso}%)
        </p>
        <div
          className="quiz-progresso"
          role="progressbar"
          aria-valuenow={progresso}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="quiz-progresso-barra" style={{ width: `${progresso}%` }} />
        </div>

        <h1 className="quiz-pergunta">{pergunta.texto}</h1>

        <div className="quiz-opcoes">
          {pergunta.opcoes.map((opcao, indice) => (
            <button
              key={opcao.texto}
              type="button"
              className={selecionada === indice ? 'quiz-opcao selecionada' : 'quiz-opcao'}
              aria-pressed={selecionada === indice}
              onClick={() => escolher(indice)}
            >
              {opcao.texto}
            </button>
          ))}
        </div>

        <div className="quiz-navegacao">
          <button
            type="button"
            className="btn-secundario quiz-voltar"
            onClick={() => setAtual(atual - 1)}
            disabled={atual === 0}
          >
            ← Voltar
          </button>
          <BotaoVermelho onClick={avancar} disabled={selecionada === null}>
            {atual === perguntas.length - 1 ? 'Ver Resultado →' : 'Próxima →'}
          </BotaoVermelho>
        </div>
        {selecionada === null && (
          <p className="aviso">Escolha uma alternativa para continuar.</p>
        )}
      </main>
      <Rodape />
    </div>
  );
}
