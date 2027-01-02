import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Navbar } from '../../componentes/Navbar/Navbar';
import { Rodape } from '../../componentes/Rodape/Rodape';
import { BotaoVermelho } from '../../componentes/Botoes/Vermelho/BotaoVermelho';
import { useDados } from '../../dados/contexto';
import '../paginas.css';
import './CursoDetalhe.css';

const abas = [
  { id: 'visao-geral', rotulo: 'Visão Geral' },
  { id: 'grade', rotulo: 'Foco e Estrutura' },
  { id: 'depoimentos', rotulo: 'Depoimentos na Prática' },
];

export function CursoDetalhe() {
  const { slug } = useParams();
  const { cursosPublicos, depoimentos, salvarDepoimento } = useDados();
  const curso = cursosPublicos.find((c) => c.slug === slug);
  const depoimentosAprovados = depoimentos.filter(
    (d) => d.cursoSlug === slug && d.status === 'aprovado',
  );
  const [abaAtiva, setAbaAtiva] = useState('visao-geral');
  const [mostrarForm, setMostrarForm] = useState(false);
  const [depoimentoEnviado, setDepoimentoEnviado] = useState(false);
  const [erroDepoimento, setErroDepoimento] = useState('');

  if (!curso) {
    return <Navigate to="/cursos" replace />;
  }

  async function enviarDepoimento(evento) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const nome = String(dados.get('nome') ?? '').trim();
    const turma = String(dados.get('turma') ?? '').trim();
    setErroDepoimento('');
    try {
      await salvarDepoimento({
        autor: turma ? `${nome}, ${turma}` : nome,
        cursoSlug: curso.slug,
        texto: String(dados.get('texto') ?? '').trim(),
      });
      setDepoimentoEnviado(true);
      setMostrarForm(false);
    } catch (erro) {
      setErroDepoimento(erro.message);
    }
  }

  return (
    <div className="pagina">
      <Navbar />
      <main className="pagina-conteudo">
        <Link to="/cursos" className="curso-voltar">
          ← Todos os cursos
        </Link>
        <h1>{curso.nomeCompleto}</h1>
        <p className="curso-meta">
          <span>
            <strong>Modalidade:</strong> {curso.modalidade}
          </span>
          <span>
            <strong>Duração:</strong> {curso.duracao}
          </span>
          <span>
            <strong>Período:</strong> {curso.periodo}
          </span>
          <span>
            <strong>Vagas:</strong>{' '}
            {curso.vagas ?? 'conforme edital do Vestibulinho'}
          </span>
          <span>
            <strong>Concorrência:</strong> {curso.concorrencia}
          </span>
        </p>

        <div className="curso-abas" role="tablist">
          {abas.map((aba) => (
            <button
              key={aba.id}
              type="button"
              role="tab"
              aria-selected={abaAtiva === aba.id}
              className={abaAtiva === aba.id ? 'aba ativa' : 'aba'}
              onClick={() => setAbaAtiva(aba.id)}
            >
              {aba.rotulo}
            </button>
          ))}
        </div>

        {abaAtiva === 'visao-geral' && (
          <section className="card">
            <h2 className="curso-secao-titulo">Sobre o curso</h2>
            <p className="curso-texto">{curso.descricao}</p>
            <p className="curso-texto">
              <strong>Foco do curso:</strong> {curso.foco}
            </p>
            <p className="curso-texto">
              <strong>Requisito:</strong> {curso.requisito}
            </p>
            {curso.local && (
              <p className="curso-texto">
                <strong>Local:</strong> {curso.local}
              </p>
            )}
            {curso.ofertaAlternada && (
              <p className="curso-texto">
                <strong>Oferta alternada:</strong> a abertura de turmas
                varia conforme o edital semestral do Vestibulinho.
              </p>
            )}
            <div className="curso-acoes">
              <BotaoVermelho to={`/comparador?a=${curso.slug}`}>
                Comparar Curso
              </BotaoVermelho>
              <BotaoVermelho to="/simulador">Simular minha Nota</BotaoVermelho>
            </div>
          </section>
        )}

        {abaAtiva === 'grade' && (
          <section className="card">
            <h2 className="curso-secao-titulo">Foco e estrutura do curso</h2>
            <p className="curso-texto">{curso.foco}</p>
            <ul className="curso-disciplinas">
              <li>
                <span>Modalidade</span>
                <span className="curso-horas">{curso.modalidade}</span>
              </li>
              <li>
                <span>Período</span>
                <span className="curso-horas">{curso.periodo}</span>
              </li>
              <li>
                <span>Duração</span>
                <span className="curso-horas">{curso.duracao}</span>
              </li>
              <li>
                <span>Vagas</span>
                <span className="curso-horas">
                  {curso.vagas ?? 'Conforme edital do Vestibulinho'}
                </span>
              </li>
              <li>
                <span>Requisito</span>
                <span className="curso-horas">{curso.requisito}</span>
              </li>
              {curso.local && (
                <li>
                  <span>Local</span>
                  <span className="curso-horas">{curso.local}</span>
                </li>
              )}
            </ul>
            {curso.grade?.length > 0 && (
              <>
                <h3 className="curso-secao-titulo">Grade Curricular</h3>
                <ul className="curso-disciplinas">
                  {curso.grade.map((materia, indice) => (
                    <li key={indice}>
                      <span>{materia.modulo} · {materia.materia}</span>
                      <span className="curso-horas">{materia.carga}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className="aviso">
              A grade curricular detalhada (disciplinas e cargas horárias)
              deve ser confirmada no site oficial da ETEC MAM
              (etecmam.cps.sp.gov.br) e no edital do Vestibulinho.
            </p>
          </section>
        )}

        {abaAtiva === 'depoimentos' && (
          <section>
            <h2 className="curso-secao-titulo">Depoimentos de Ex-alunos</h2>
            {depoimentosAprovados.length === 0 ? (
              <p className="curso-texto">
                Ainda não há depoimentos aprovados para este curso.
              </p>
            ) : (
              <div className="grade-cards curso-depoimentos">
                {depoimentosAprovados.map((depoimento) => (
                  <blockquote key={depoimento.id} className="card">
                    <p>“{depoimento.texto}”</p>
                    <footer>{depoimento.autor}</footer>
                  </blockquote>
                ))}
              </div>
            )}

            {erroDepoimento && <p className="erro-form">{erroDepoimento}</p>}
            {depoimentoEnviado && (
              <p className="sucesso-form curso-feedback">
                Depoimento enviado! Ele passa pela moderação da coordenação
                antes de aparecer aqui.
              </p>
            )}

            {!mostrarForm && !depoimentoEnviado && (
              <button
                type="button"
                className="btn-secundario curso-enviar"
                onClick={() => setMostrarForm(true)}
              >
                + Enviar meu depoimento
              </button>
            )}

            {mostrarForm && (
              <form className="card curso-form" onSubmit={enviarDepoimento}>
                <div className="campo">
                  <label htmlFor="dep-nome">Seu nome</label>
                  <input id="dep-nome" name="nome" required placeholder="Ex.: Maria Silva" />
                </div>
                <div className="campo">
                  <label htmlFor="dep-turma">Turma / ano</label>
                  <input id="dep-turma" name="turma" placeholder="Ex.: turma 2024" />
                </div>
                <div className="campo">
                  <label htmlFor="dep-texto">Depoimento</label>
                  <textarea
                    id="dep-texto"
                    name="texto"
                    required
                    rows={4}
                    placeholder="Conte como foi sua experiência no curso"
                  />
                </div>
                <BotaoVermelho type="submit">Enviar para moderação</BotaoVermelho>
              </form>
            )}
          </section>
        )}
      </main>
      <Rodape />
    </div>
  );
}
