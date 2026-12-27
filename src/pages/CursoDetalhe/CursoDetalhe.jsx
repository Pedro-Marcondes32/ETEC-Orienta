import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Navbar } from '../../componentes/Navbar/Navbar';
import { Rodape } from '../../componentes/Rodape/Rodape';
import { BotaoVermelho } from '../../componentes/Botoes/Vermelho/BotaoVermelho';
import { buscarCurso } from '../../dados/cursos';
import '../paginas.css';
import './CursoDetalhe.css';

const abas = [
  { id: 'visao-geral', rotulo: 'Visão Geral' },
  { id: 'grade', rotulo: 'Grade Curricular' },
  { id: 'depoimentos', rotulo: 'Depoimentos na Prática' },
];

export function CursoDetalhe() {
  const { slug } = useParams();
  const curso = buscarCurso(slug);
  const [abaAtiva, setAbaAtiva] = useState('grade');
  const [mostrarForm, setMostrarForm] = useState(false);
  const [depoimentoEnviado, setDepoimentoEnviado] = useState(false);

  if (!curso) {
    return <Navigate to="/cursos" replace />;
  }

  function enviarDepoimento(evento) {
    evento.preventDefault();
    // Sem backend por enquanto: o depoimento só é registrado nesta tela
    // e, no fluxo real, iria para a moderação do painel admin.
    setDepoimentoEnviado(true);
    setMostrarForm(false);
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
            <strong>Eixo:</strong> {curso.eixo}
          </span>
          <span>
            <strong>Duração:</strong> {curso.duracao}
          </span>
          <span>
            <strong>Período:</strong> {curso.periodo}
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
              <strong>Foco principal:</strong> {curso.foco}
            </p>
            <p className="curso-texto">
              <strong>Principais matérias:</strong> {curso.materias}
            </p>
            <p className="curso-texto">
              <strong>Áreas de atuação:</strong> {curso.areas}
            </p>
            <div className="curso-acoes">
              <BotaoVermelho to={`/comparador?a=${curso.slug}`}>
                Comparar Curso
              </BotaoVermelho>
              <BotaoVermelho to="/simulador">Simular minha Nota</BotaoVermelho>
            </div>
          </section>
        )}

        {abaAtiva === 'grade' && (
          <section>
            {curso.grade.map((modulo) => (
              <div key={modulo.modulo} className="card curso-modulo">
                <h2 className="curso-secao-titulo">{modulo.modulo}</h2>
                <ul className="curso-disciplinas">
                  {modulo.disciplinas.map((disciplina) => (
                    <li key={disciplina.nome}>
                      <span>{disciplina.nome}</span>
                      <span className="curso-horas">{disciplina.horas}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {abaAtiva === 'depoimentos' && (
          <section>
            <h2 className="curso-secao-titulo">Depoimentos de Ex-alunos</h2>
            {curso.depoimentos.length === 0 ? (
              <p className="curso-texto">
                Ainda não há depoimentos aprovados para este curso.
              </p>
            ) : (
              <div className="grade-cards curso-depoimentos">
                {curso.depoimentos.map((depoimento) => (
                  <blockquote key={depoimento.texto} className="card">
                    <p>“{depoimento.texto}”</p>
                    <footer>{depoimento.autor}</footer>
                  </blockquote>
                ))}
              </div>
            )}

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
                  <input id="dep-nome" required placeholder="Ex.: Maria Silva" />
                </div>
                <div className="campo">
                  <label htmlFor="dep-turma">Turma / ano</label>
                  <input id="dep-turma" placeholder="Ex.: turma 2024" />
                </div>
                <div className="campo">
                  <label htmlFor="dep-texto">Depoimento</label>
                  <textarea
                    id="dep-texto"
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
