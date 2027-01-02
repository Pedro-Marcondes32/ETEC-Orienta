const express = require('express');
const { pool } = require('../config/db');
const { ErroHttp, naoEncontrado, rota } = require('../util/erros');
const { texto, inteiro, decimal, opcao, idPositivo } = require('../util/validacao');
const { buscarPerguntas } = require('../util/consultas');

const router = express.Router();

function validarPergunta(corpo) {
  const opcoesBrutas = corpo.opcoes ?? corpo.alternativas;
  if (!Array.isArray(opcoesBrutas) || opcoesBrutas.length < 2) {
    throw new ErroHttp(400, 'A pergunta precisa de pelo menos 2 alternativas.');
  }
  const opcoes = opcoesBrutas.map((opcaoBruta, indice) => {
    const pontosBrutos = opcaoBruta.pontos ?? {};
    if (!pontosBrutos || typeof pontosBrutos !== 'object' || Array.isArray(pontosBrutos)) {
      throw new ErroHttp(400, 'Os pontos de cada alternativa devem ser um objeto { slugDoCurso: peso }.');
    }
    const pontos = {};
    for (const [slug, peso] of Object.entries(pontosBrutos)) {
      const pesoValidado = decimal(peso, `peso para ${slug}`, { obrigatorio: true, minimo: 0.01, maximo: 999 });
      pontos[texto(slug, 'slug do curso', { maximo: 120 })] = pesoValidado;
    }
    return {
      texto: texto(opcaoBruta.texto, 'texto da alternativa', { maximo: 500 }),
      ordem: inteiro(opcaoBruta.ordem, 'ordem da alternativa', { minimo: 0 }) ?? indice + 1,
      pontos,
    };
  });

  return {
    texto: texto(corpo.texto, 'texto', { maximo: 500 }),
    ordem: inteiro(corpo.ordem, 'ordem', { minimo: 0 }),
    status: opcao(corpo.status, 'status', ['ativa', 'inativa'], 'ativa'),
    opcoes,
  };
}

async function salvarAlternativas(conexao, perguntaId, opcoes) {
  await conexao.query('DELETE FROM alternativas WHERE pergunta_id = ?', [perguntaId]);

  // Resolve slug -> id uma vez; slug desconhecido é erro de validação.
  const slugs = [...new Set(opcoes.flatMap((opcao) => Object.keys(opcao.pontos)))];
  const idPorSlug = new Map();
  if (slugs.length) {
    const [cursos] = await conexao.query('SELECT id, slug FROM cursos WHERE slug IN (?)', [slugs]);
    for (const curso of cursos) idPorSlug.set(curso.slug, curso.id);
    const desconhecido = slugs.find((slug) => !idPorSlug.has(slug));
    if (desconhecido) {
      throw new ErroHttp(400, `Curso não encontrado para pontuar: "${desconhecido}".`);
    }
  }

  for (const opcao of opcoes) {
    const [resultado] = await conexao.query(
      'INSERT INTO alternativas (pergunta_id, texto, ordem) VALUES (?, ?, ?)',
      [perguntaId, opcao.texto, opcao.ordem],
    );
    for (const [slug, peso] of Object.entries(opcao.pontos)) {
      await conexao.query(
        'INSERT INTO alternativa_pontuacoes (alternativa_id, curso_id, peso) VALUES (?, ?, ?)',
        [resultado.insertId, idPorSlug.get(slug), peso],
      );
    }
  }
}

async function renumerar(conexao) {
  const [perguntas] = await conexao.query('SELECT id FROM perguntas ORDER BY ordem, id');
  for (let indice = 0; indice < perguntas.length; indice += 1) {
    await conexao.query('UPDATE perguntas SET ordem = ? WHERE id = ?', [indice + 1, perguntas[indice].id]);
  }
}

router.get(
  '/perguntas',
  rota(async (req, res) => {
    res.json({ perguntas: await buscarPerguntas() });
  }),
);

router.get(
  '/perguntas/:id',
  rota(async (req, res) => {
    const [pergunta] = await buscarPerguntas({ id: idPositivo(req.params.id) });
    if (!pergunta) throw naoEncontrado('Pergunta');
    res.json({ pergunta });
  }),
);

router.post(
  '/perguntas',
  rota(async (req, res) => {
    const pergunta = validarPergunta(req.body || {});
    const conexao = await pool.getConnection();
    try {
      await conexao.beginTransaction();
      let ordem = pergunta.ordem;
      if (ordem === null) {
        const [[linha]] = await conexao.query('SELECT COALESCE(MAX(ordem), 0) + 1 AS proxima FROM perguntas');
        ordem = linha.proxima;
      }
      const [resultado] = await conexao.query(
        'INSERT INTO perguntas (texto, ordem, status) VALUES (?, ?, ?)',
        [pergunta.texto, ordem, pergunta.status],
      );
      await salvarAlternativas(conexao, resultado.insertId, pergunta.opcoes);
      await renumerar(conexao);
      await conexao.commit();
      const [criada] = await buscarPerguntas({ id: resultado.insertId });
      res.status(201).json({ pergunta: criada });
    } catch (erro) {
      await conexao.rollback();
      throw erro;
    } finally {
      conexao.release();
    }
  }),
);

router.put(
  '/perguntas/:id',
  rota(async (req, res) => {
    const id = idPositivo(req.params.id);
    const pergunta = validarPergunta(req.body || {});
    const conexao = await pool.getConnection();
    try {
      await conexao.beginTransaction();
      const [[existente]] = await conexao.query('SELECT id, ordem FROM perguntas WHERE id = ? FOR UPDATE', [id]);
      if (!existente) throw naoEncontrado('Pergunta');
      await conexao.query('UPDATE perguntas SET texto = ?, ordem = ?, status = ? WHERE id = ?', [
        pergunta.texto,
        pergunta.ordem ?? existente.ordem,
        pergunta.status,
        id,
      ]);
      await salvarAlternativas(conexao, id, pergunta.opcoes);
      await renumerar(conexao);
      await conexao.commit();
      const [atualizada] = await buscarPerguntas({ id });
      res.json({ pergunta: atualizada });
    } catch (erro) {
      await conexao.rollback();
      throw erro;
    } finally {
      conexao.release();
    }
  }),
);

router.delete(
  '/perguntas/:id',
  rota(async (req, res) => {
    const id = idPositivo(req.params.id);
    const conexao = await pool.getConnection();
    try {
      await conexao.beginTransaction();
      const [resultado] = await conexao.query('DELETE FROM perguntas WHERE id = ?', [id]);
      if (!resultado.affectedRows) throw naoEncontrado('Pergunta');
      await renumerar(conexao);
      await conexao.commit();
      res.json({ mensagem: 'Pergunta excluída.' });
    } catch (erro) {
      await conexao.rollback();
      throw erro;
    } finally {
      conexao.release();
    }
  }),
);

// Sobe/desce uma posição, como as setas ↑↓ do painel.
router.patch(
  '/perguntas/:id/mover',
  rota(async (req, res) => {
    const id = idPositivo(req.params.id);
    const direcao = inteiro(req.body?.direcao, 'direcao', { obrigatorio: true });
    if (direcao !== -1 && direcao !== 1) {
      throw new ErroHttp(400, 'A direção deve ser -1 (subir) ou 1 (descer).');
    }
    const conexao = await pool.getConnection();
    try {
      await conexao.beginTransaction();
      const [perguntas] = await conexao.query('SELECT id FROM perguntas ORDER BY ordem, id FOR UPDATE');
      const indice = perguntas.findIndex((pergunta) => pergunta.id === id);
      if (indice < 0) throw naoEncontrado('Pergunta');
      const destino = indice + direcao;
      if (destino >= 0 && destino < perguntas.length) {
        [perguntas[indice], perguntas[destino]] = [perguntas[destino], perguntas[indice]];
        for (let i = 0; i < perguntas.length; i += 1) {
          await conexao.query('UPDATE perguntas SET ordem = ? WHERE id = ?', [i + 1, perguntas[i].id]);
        }
      }
      await conexao.commit();
      res.json({ perguntas: await buscarPerguntas() });
    } catch (erro) {
      await conexao.rollback();
      throw erro;
    } finally {
      conexao.release();
    }
  }),
);

// Reordena tudo de uma vez: { ids: [3, 1, 2, ...] }
router.put(
  '/perguntas-ordem',
  rota(async (req, res) => {
    const ids = req.body?.ids;
    if (!Array.isArray(ids) || !ids.length) {
      throw new ErroHttp(400, 'Envie a nova ordem em { ids: [...] }.');
    }
    const idsValidados = ids.map((id) => idPositivo(id));
    if (new Set(idsValidados).size !== idsValidados.length) {
      throw new ErroHttp(400, 'A lista de ids tem repetidos.');
    }
    const conexao = await pool.getConnection();
    try {
      await conexao.beginTransaction();
      const [existentes] = await conexao.query('SELECT id FROM perguntas FOR UPDATE');
      if (existentes.length !== idsValidados.length) {
        throw new ErroHttp(400, 'A lista deve conter todas as perguntas, sem faltar nenhuma.');
      }
      for (let i = 0; i < idsValidados.length; i += 1) {
        const [resultado] = await conexao.query('UPDATE perguntas SET ordem = ? WHERE id = ?', [
          i + 1,
          idsValidados[i],
        ]);
        if (!resultado.affectedRows && !existentes.some((p) => p.id === idsValidados[i])) {
          throw naoEncontrado('Pergunta');
        }
      }
      await conexao.commit();
      res.json({ perguntas: await buscarPerguntas() });
    } catch (erro) {
      await conexao.rollback();
      throw erro;
    } finally {
      conexao.release();
    }
  }),
);

module.exports = router;
