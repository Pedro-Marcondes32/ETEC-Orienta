const express = require('express');
const { pool } = require('../config/db');
const { ErroHttp, naoEncontrado, rota } = require('../util/erros');
const { texto, inteiro, decimal, booleano, opcao, idPositivo, gerarSlug } = require('../util/validacao');
const { buscarCursos } = require('../util/consultas');

const router = express.Router();

function validarCurso(corpo) {
  const nome = texto(corpo.nome, 'nome', { maximo: 160 });
  const slugBruto = corpo.slug ? texto(corpo.slug, 'slug', { maximo: 120 }) : gerarSlug(nome);
  const slug = gerarSlug(slugBruto);
  if (!slug) throw new ErroHttp(400, 'Informe um slug válido para o curso.');

  const gradeBruta = corpo.grade ?? [];
  if (!Array.isArray(gradeBruta)) throw new ErroHttp(400, 'A grade curricular deve ser uma lista.');
  const grade = gradeBruta.map((item, indice) => ({
    modulo: texto(item.modulo, 'módulo da grade', { maximo: 80 }),
    materia: texto(item.materia, 'matéria da grade', { maximo: 160 }),
    cargaHoraria: texto(item.cargaHoraria ?? item.carga_horaria, 'carga horária', {
      obrigatorio: false,
      maximo: 50,
    }),
    ordem: inteiro(item.ordem, 'ordem da grade', { minimo: 0 }) ?? indice + 1,
  }));

  return {
    slug,
    nome,
    nomeCompleto: texto(corpo.nomeCompleto ?? corpo.nome_completo ?? nome, 'nomeCompleto', { maximo: 255 }),
    grupo: texto(corpo.grupo, 'grupo', { maximo: 80 }),
    modalidade: texto(corpo.modalidade, 'modalidade', { maximo: 160 }),
    eixo: texto(corpo.eixo, 'eixo', { obrigatorio: false, maximo: 120 }),
    periodo: texto(corpo.periodo, 'periodo', { maximo: 80 }),
    vagas: inteiro(corpo.vagas, 'vagas', { minimo: 1, maximo: 10000 }),
    duracaoTexto: texto(corpo.duracao ?? corpo.duracaoTexto ?? corpo.duracao_texto, 'duracao', { maximo: 120 }),
    duracaoSemestres: inteiro(corpo.duracaoSemestres ?? corpo.duracao_semestres, 'duracaoSemestres', {
      minimo: 1,
      maximo: 40,
    }),
    requisito: texto(corpo.requisito, 'requisito', { maximo: 255 }),
    local: texto(corpo.local, 'local', { obrigatorio: false, maximo: 160 }),
    foco: texto(corpo.foco, 'foco', { maximo: 3000 }),
    descricao: texto(corpo.descricao, 'descricao', { maximo: 3000 }),
    concorrenciaTexto: texto(corpo.concorrencia ?? corpo.concorrenciaTexto, 'concorrencia', {
      obrigatorio: false,
      maximo: 120,
    }),
    candidatosPorVaga: decimal(corpo.candidatosVaga ?? corpo.candidatosPorVaga, 'candidatosVaga', {
      minimo: 0,
      maximo: 999,
    }),
    notaAlta: inteiro(corpo.notaAlta, 'notaAlta', { minimo: 0, maximo: 100 }),
    notaMedia: inteiro(corpo.notaMedia, 'notaMedia', { minimo: 0, maximo: 100 }),
    ofertaAlternada: booleano(corpo.ofertaAlternada, false) ? 1 : 0,
    status: opcao(corpo.status, 'status', ['publicado', 'rascunho'], 'publicado'),
    ordemExibicao: inteiro(corpo.ordemExibicao, 'ordemExibicao', { minimo: 0 }) ?? 0,
    grade,
  };
}

async function salvarGrade(conexao, cursoId, grade) {
  await conexao.query('DELETE FROM grade_curricular WHERE curso_id = ?', [cursoId]);
  for (const item of grade) {
    await conexao.query(
      'INSERT INTO grade_curricular (curso_id, modulo, materia, carga_horaria, ordem) VALUES (?, ?, ?, ?, ?)',
      [cursoId, item.modulo, item.materia, item.cargaHoraria, item.ordem],
    );
  }
}

const COLUNAS = [
  'slug', 'nome', 'nome_completo', 'grupo', 'modalidade', 'eixo', 'periodo',
  'vagas', 'duracao_texto', 'duracao_semestres', 'requisito', 'local', 'foco',
  'descricao', 'concorrencia_texto', 'candidatos_por_vaga', 'nota_alta',
  'nota_media', 'oferta_alternada', 'status', 'ordem_exibicao',
];

function valores(curso) {
  return [
    curso.slug, curso.nome, curso.nomeCompleto, curso.grupo, curso.modalidade,
    curso.eixo, curso.periodo, curso.vagas, curso.duracaoTexto,
    curso.duracaoSemestres, curso.requisito, curso.local, curso.foco,
    curso.descricao, curso.concorrenciaTexto, curso.candidatosPorVaga,
    curso.notaAlta, curso.notaMedia, curso.ofertaAlternada, curso.status,
    curso.ordemExibicao,
  ];
}

router.get(
  '/cursos',
  rota(async (req, res) => {
    res.json({ cursos: await buscarCursos() });
  }),
);

router.get(
  '/cursos/:id',
  rota(async (req, res) => {
    const [curso] = await buscarCursos({ id: idPositivo(req.params.id) });
    if (!curso) throw naoEncontrado('Curso');
    res.json({ curso });
  }),
);

router.post(
  '/cursos',
  rota(async (req, res) => {
    const curso = validarCurso(req.body || {});
    const conexao = await pool.getConnection();
    try {
      await conexao.beginTransaction();
      const [resultado] = await conexao.query(
        `INSERT INTO cursos (${COLUNAS.join(', ')}) VALUES (${COLUNAS.map(() => '?').join(', ')})`,
        valores(curso),
      );
      await salvarGrade(conexao, resultado.insertId, curso.grade);
      await conexao.commit();
      const [criado] = await buscarCursos({ id: resultado.insertId });
      res.status(201).json({ curso: criado });
    } catch (erro) {
      await conexao.rollback();
      throw erro;
    } finally {
      conexao.release();
    }
  }),
);

router.put(
  '/cursos/:id',
  rota(async (req, res) => {
    const id = idPositivo(req.params.id);
    const curso = validarCurso(req.body || {});
    const conexao = await pool.getConnection();
    try {
      await conexao.beginTransaction();
      const [[existente]] = await conexao.query('SELECT id FROM cursos WHERE id = ? FOR UPDATE', [id]);
      if (!existente) throw naoEncontrado('Curso');
      await conexao.query(
        `UPDATE cursos SET ${COLUNAS.map((coluna) => `${coluna} = ?`).join(', ')} WHERE id = ?`,
        [...valores(curso), id],
      );
      await salvarGrade(conexao, id, curso.grade);
      await conexao.commit();
      const [atualizado] = await buscarCursos({ id });
      res.json({ curso: atualizado });
    } catch (erro) {
      await conexao.rollback();
      throw erro;
    } finally {
      conexao.release();
    }
  }),
);

router.delete(
  '/cursos/:id',
  rota(async (req, res) => {
    const id = idPositivo(req.params.id);
    const [resultado] = await pool.query('DELETE FROM cursos WHERE id = ?', [id]);
    if (!resultado.affectedRows) throw naoEncontrado('Curso');
    res.json({ mensagem: 'Curso excluído.' });
  }),
);

module.exports = router;
