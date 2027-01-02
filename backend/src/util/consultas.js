const { pool } = require('../config/db');
const {
  formatarCurso,
  formatarGrade,
  formatarDepoimento,
  formatarTeste,
} = require('./formatadores');

function agruparPor(linhas, chave) {
  const mapa = new Map();
  for (const linha of linhas) {
    const valor = linha[chave];
    if (!mapa.has(valor)) mapa.set(valor, []);
    mapa.get(valor).push(linha);
  }
  return mapa;
}

// Busca cursos e já embute grade + depoimentos aprovados,
// no mesmo formato que as telas públicas consomem hoje.
async function buscarCursos({ somentePublicados = false, slug = null, id = null } = {}) {
  const condicoes = [];
  const parametros = [];
  if (somentePublicados) condicoes.push("c.status = 'publicado'");
  if (slug) {
    condicoes.push('c.slug = ?');
    parametros.push(slug);
  }
  if (id) {
    condicoes.push('c.id = ?');
    parametros.push(id);
  }

  const [cursos] = await pool.query(
    `SELECT c.* FROM cursos c
     ${condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : ''}
     ORDER BY c.ordem_exibicao, c.id`,
    parametros,
  );
  if (!cursos.length) return [];

  const ids = cursos.map((curso) => curso.id);
  const [grades] = await pool.query(
    'SELECT * FROM grade_curricular WHERE curso_id IN (?) ORDER BY curso_id, ordem, id',
    [ids],
  );
  const [depoimentos] = await pool.query(
    `SELECT d.*, c.slug AS curso_slug, c.nome AS curso_nome
       FROM depoimentos d
       JOIN cursos c ON c.id = d.curso_id
      WHERE d.curso_id IN (?) AND d.status = 'aprovado'
      ORDER BY d.curso_id, d.enviado_em DESC, d.id DESC`,
    [ids],
  );

  const gradesPorCurso = agruparPor(grades, 'curso_id');
  const depoimentosPorCurso = agruparPor(depoimentos, 'curso_id');

  return cursos.map((curso) =>
    formatarCurso(
      curso,
      (gradesPorCurso.get(curso.id) || []).map(formatarGrade),
      (depoimentosPorCurso.get(curso.id) || []).map(formatarDepoimento),
    ),
  );
}

// Perguntas com alternativas e pontos: { slugDoCurso: peso },
// exatamente como src/dados/quiz.js monta no front.
async function buscarPerguntas({ somenteAtivas = false, id = null } = {}) {
  const condicoes = [];
  const parametros = [];
  if (somenteAtivas) condicoes.push("status = 'ativa'");
  if (id) {
    condicoes.push('id = ?');
    parametros.push(id);
  }

  const [perguntas] = await pool.query(
    `SELECT * FROM perguntas
     ${condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : ''}
     ORDER BY ordem, id`,
    parametros,
  );
  if (!perguntas.length) return [];

  const ids = perguntas.map((pergunta) => pergunta.id);
  const [alternativas] = await pool.query(
    'SELECT * FROM alternativas WHERE pergunta_id IN (?) ORDER BY pergunta_id, ordem, id',
    [ids],
  );
  const idsAlternativas = alternativas.map((alternativa) => alternativa.id);
  let pontuacoes = [];
  if (idsAlternativas.length) {
    [pontuacoes] = await pool.query(
      `SELECT p.alternativa_id, p.peso, c.slug AS curso_slug
         FROM alternativa_pontuacoes p
         JOIN cursos c ON c.id = p.curso_id
        WHERE p.alternativa_id IN (?)
        ORDER BY p.alternativa_id, c.ordem_exibicao, c.id`,
      [idsAlternativas],
    );
  }

  const pontosPorAlternativa = new Map();
  for (const pontuacao of pontuacoes) {
    if (!pontosPorAlternativa.has(pontuacao.alternativa_id)) {
      pontosPorAlternativa.set(pontuacao.alternativa_id, {});
    }
    pontosPorAlternativa.get(pontuacao.alternativa_id)[pontuacao.curso_slug] =
      Number(pontuacao.peso);
  }
  const alternativasPorPergunta = agruparPor(alternativas, 'pergunta_id');

  return perguntas.map((pergunta) => ({
    id: pergunta.id,
    texto: pergunta.texto,
    ordem: pergunta.ordem,
    status: pergunta.status,
    opcoes: (alternativasPorPergunta.get(pergunta.id) || []).map((alternativa) => ({
      id: alternativa.id,
      texto: alternativa.texto,
      ordem: alternativa.ordem,
      pontos: pontosPorAlternativa.get(alternativa.id) || {},
    })),
    criadoEm: pergunta.criado_em,
    atualizadoEm: pergunta.atualizado_em,
  }));
}

async function buscarDepoimentos({ status = null, id = null } = {}) {
  const condicoes = [];
  const parametros = [];
  if (status) {
    condicoes.push('d.status = ?');
    parametros.push(status);
  }
  if (id) {
    condicoes.push('d.id = ?');
    parametros.push(id);
  }
  const [linhas] = await pool.query(
    `SELECT d.*, c.slug AS curso_slug, c.nome AS curso_nome
       FROM depoimentos d
       JOIN cursos c ON c.id = d.curso_id
      ${condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : ''}
      ORDER BY d.enviado_em DESC, d.id DESC`,
    parametros,
  );
  return linhas.map(formatarDepoimento);
}

async function buscarTestes({ de = null, ate = null, cursoSlug = null } = {}) {
  const condicoes = [];
  const parametros = [];
  if (de) {
    condicoes.push('t.realizado_em >= ?');
    parametros.push(`${de} 00:00:00`);
  }
  if (ate) {
    condicoes.push('t.realizado_em < DATE_ADD(?, INTERVAL 1 DAY)');
    parametros.push(`${ate} 00:00:00`);
  }
  if (cursoSlug) {
    condicoes.push('c.slug = ?');
    parametros.push(cursoSlug);
  }

  const [testes] = await pool.query(
    `SELECT t.*, c.slug AS curso_slug
       FROM testes t
       LEFT JOIN cursos c ON c.id = t.curso_recomendado_id
      ${condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : ''}
      ORDER BY t.realizado_em DESC, t.id DESC`,
    parametros,
  );
  if (!testes.length) return [];

  const ids = testes.map((teste) => teste.id);
  const [respostas] = await pool.query(
    'SELECT * FROM teste_respostas WHERE teste_id IN (?) ORDER BY teste_id, ordem, id',
    [ids],
  );
  const respostasPorTeste = agruparPor(respostas, 'teste_id');

  return testes.map((teste) =>
    formatarTeste(
      teste,
      (respostasPorTeste.get(teste.id) || []).map((resposta) => ({
        id: resposta.id,
        perguntaId: resposta.pergunta_id,
        alternativaId: resposta.alternativa_id,
        ordem: resposta.ordem,
        pergunta: resposta.pergunta_texto,
        alternativa: resposta.alternativa_texto,
      })),
    ),
  );
}

module.exports = { buscarCursos, buscarPerguntas, buscarDepoimentos, buscarTestes };
