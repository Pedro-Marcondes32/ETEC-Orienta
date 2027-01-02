const express = require('express');
const env = require('../config/env');
const { pool, testarConexao } = require('../config/db');
const { ErroHttp, naoEncontrado, rota } = require('../util/erros');
const { texto, inteiro } = require('../util/validacao');
const { buscarCursos, buscarPerguntas } = require('../util/consultas');
const { formatarDepoimento, formatarTeste } = require('../util/formatadores');

const router = express.Router();

router.get(
  '/saude',
  rota(async (req, res) => {
    try {
      await testarConexao();
      res.json({ status: 'ok', banco: 'conectado' });
    } catch {
      res.status(503).json({
        status: 'erro',
        banco: 'sem conexão',
        erro: env.producao
          ? 'Não foi possível conectar ao MySQL. Confira as variáveis do banco na hospedagem.'
          : 'Não foi possível conectar ao MySQL. Confira se o MySQL do XAMPP está ligado e se o arquivo .env está correto.',
      });
    }
  }),
);

router.get(
  '/configuracoes',
  rota(async (req, res) => {
    const [linhas] = await pool.query('SELECT chave, valor FROM configuracoes ORDER BY chave');
    const configuracoes = Object.fromEntries(linhas.map((linha) => [linha.chave, linha.valor]));
    res.json({ configuracoes });
  }),
);

router.get(
  '/cursos',
  rota(async (req, res) => {
    const cursos = await buscarCursos({ somentePublicados: true });
    res.json({ cursos });
  }),
);

router.get(
  '/cursos/:slug',
  rota(async (req, res) => {
    const [curso] = await buscarCursos({ somentePublicados: true, slug: req.params.slug });
    if (!curso) throw naoEncontrado('Curso');
    res.json({ curso });
  }),
);

router.get(
  '/perguntas',
  rota(async (req, res) => {
    const perguntas = await buscarPerguntas({ somenteAtivas: true });
    res.json({ perguntas });
  }),
);

// Registra um Quiz Vocacional concluído. As respostas são gravadas
// como cópia dos textos (snapshot), igual ao relatório atual.
router.post(
  '/testes',
  rota(async (req, res) => {
    const corpo = req.body || {};
    const cursoSlug = texto(corpo.cursoSlug || corpo.cursoRecomendadoSlug, 'cursoSlug', { maximo: 120 });
    const compatibilidade = inteiro(corpo.compatibilidade, 'compatibilidade', {
      obrigatorio: true,
      minimo: 0,
      maximo: 100,
    });
    const respostas = corpo.respostas;
    if (!Array.isArray(respostas) || respostas.length === 0) {
      throw new ErroHttp(400, 'Envie as respostas do teste em uma lista não vazia.');
    }
    if (respostas.length > 100) {
      throw new ErroHttp(400, 'O teste tem respostas demais.');
    }

    const respostasValidadas = respostas.map((resposta, indice) => ({
      perguntaId: resposta.perguntaId ? inteiro(resposta.perguntaId, 'perguntaId', { minimo: 1 }) : null,
      alternativaId: resposta.alternativaId
        ? inteiro(resposta.alternativaId, 'alternativaId', { minimo: 1 })
        : null,
      ordem: inteiro(resposta.ordem, 'ordem', { minimo: 0 }) ?? indice + 1,
      pergunta: texto(resposta.pergunta || resposta.perguntaTexto, 'pergunta', { maximo: 500 }),
      alternativa: texto(resposta.alternativa || resposta.alternativaTexto, 'alternativa', {
        maximo: 500,
      }),
    }));

    const conexao = await pool.getConnection();
    try {
      await conexao.beginTransaction();
      const [[curso]] = await conexao.query(
        "SELECT id, nome FROM cursos WHERE slug = ? AND status = 'publicado'",
        [cursoSlug],
      );
      if (!curso) throw naoEncontrado('Curso recomendado');

      const [resultado] = await conexao.query(
        `INSERT INTO testes (curso_recomendado_id, curso_recomendado_nome, compatibilidade, exemplo)
         VALUES (?, ?, ?, 0)`,
        [curso.id, curso.nome, compatibilidade],
      );
      const testeId = resultado.insertId;

      for (const resposta of respostasValidadas) {
        // Se pergunta/alternativa não existirem mais, grava só o snapshot.
        let perguntaId = null;
        let alternativaId = null;
        if (resposta.perguntaId) {
          const [[pergunta]] = await conexao.query('SELECT id FROM perguntas WHERE id = ?', [
            resposta.perguntaId,
          ]);
          perguntaId = pergunta?.id || null;
        }
        if (resposta.alternativaId) {
          const [[alternativa]] = await conexao.query('SELECT id FROM alternativas WHERE id = ?', [
            resposta.alternativaId,
          ]);
          alternativaId = alternativa?.id || null;
        }
        await conexao.query(
          `INSERT INTO teste_respostas
             (teste_id, pergunta_id, alternativa_id, ordem, pergunta_texto, alternativa_texto)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [testeId, perguntaId, alternativaId, resposta.ordem, resposta.pergunta, resposta.alternativa],
        );
      }
      await conexao.commit();

      const [[teste]] = await pool.query(
        `SELECT t.*, c.slug AS curso_slug FROM testes t
          LEFT JOIN cursos c ON c.id = t.curso_recomendado_id WHERE t.id = ?`,
        [testeId],
      );
      res.status(201).json({
        teste: formatarTeste(
          teste,
          respostasValidadas.map((resposta) => ({
            perguntaId: resposta.perguntaId,
            alternativaId: resposta.alternativaId,
            ordem: resposta.ordem,
            pergunta: resposta.pergunta,
            alternativa: resposta.alternativa,
          })),
        ),
      });
    } catch (erro) {
      await conexao.rollback();
      throw erro;
    } finally {
      conexao.release();
    }
  }),
);

// Depoimento enviado pelo site entra sempre como "pendente".
router.post(
  '/depoimentos',
  rota(async (req, res) => {
    const corpo = req.body || {};
    const cursoSlug = texto(corpo.cursoSlug, 'cursoSlug', { maximo: 120 });
    const autor = texto(corpo.autor, 'autor', { maximo: 160 });
    const textoDepoimento = texto(corpo.texto, 'texto', { maximo: 3000 });

    const [[curso]] = await pool.query(
      "SELECT id, slug, nome FROM cursos WHERE slug = ? AND status = 'publicado'",
      [cursoSlug],
    );
    if (!curso) throw naoEncontrado('Curso');

    const [resultado] = await pool.query(
      `INSERT INTO depoimentos (curso_id, autor, texto, status, exemplo_ficticio)
       VALUES (?, ?, ?, 'pendente', 0)`,
      [curso.id, autor, textoDepoimento],
    );
    const [[linha]] = await pool.query(
      `SELECT d.*, c.slug AS curso_slug, c.nome AS curso_nome
         FROM depoimentos d JOIN cursos c ON c.id = d.curso_id WHERE d.id = ?`,
      [resultado.insertId],
    );
    res.status(201).json({
      mensagem: 'Depoimento enviado e aguardando moderação.',
      depoimento: formatarDepoimento(linha),
    });
  }),
);

module.exports = router;
