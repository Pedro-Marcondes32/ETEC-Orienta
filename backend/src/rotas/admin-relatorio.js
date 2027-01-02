const express = require('express');
const { pool } = require('../config/db');
const { ErroHttp, rota } = require('../util/erros');
const { buscarTestes, buscarDepoimentos } = require('../util/consultas');

const router = express.Router();

function validarData(valor, campo) {
  if (!valor) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor) || Number.isNaN(Date.parse(valor))) {
    throw new ErroHttp(400, `O filtro "${campo}" deve estar no formato AAAA-MM-DD.`);
  }
  return valor;
}

// GET /api/admin/testes?de=2026-12-01&ate=2026-12-31&cursoSlug=administracao
router.get(
  '/testes',
  rota(async (req, res) => {
    const de = validarData(req.query.de, 'de');
    const ate = validarData(req.query.ate, 'ate');
    if (de && ate && de > ate) {
      throw new ErroHttp(400, 'A data inicial não pode ser depois da data final.');
    }
    const testes = await buscarTestes({ de, ate, cursoSlug: req.query.cursoSlug || null });
    res.json({ testes, total: testes.length });
  }),
);

// Números do Dashboard: totais, curso top, gráfico e pendentes.
router.get(
  '/dashboard',
  rota(async (req, res) => {
    const [[totais]] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM testes) AS total_testes,
        (SELECT COUNT(*) FROM testes WHERE exemplo = 0) AS testes_reais,
        (SELECT COUNT(*) FROM cursos) AS total_cursos,
        (SELECT COUNT(*) FROM cursos WHERE status = 'publicado') AS cursos_publicados,
        (SELECT COUNT(*) FROM perguntas WHERE status = 'ativa') AS perguntas_ativas,
        (SELECT COUNT(*) FROM depoimentos WHERE status = 'pendente') AS depoimentos_pendentes
    `);

    const [grafico] = await pool.query(`
      SELECT curso_recomendado_nome AS curso, COUNT(*) AS testes
        FROM testes
       GROUP BY curso_recomendado_nome
       ORDER BY testes DESC, curso ASC
       LIMIT 5
    `);

    const [interessePorGrupo] = await pool.query(`
      SELECT COALESCE(c.grupo, 'Curso excluído') AS grupo, COUNT(*) AS testes
        FROM testes t
        LEFT JOIN cursos c ON c.id = t.curso_recomendado_id
       GROUP BY COALESCE(c.grupo, 'Curso excluído')
       ORDER BY testes DESC, grupo ASC
    `);

    const pendentes = await buscarDepoimentos({ status: 'pendente' });

    res.json({
      dashboard: {
        totalTestes: Number(totais.total_testes),
        testesReais: Number(totais.testes_reais),
        totalCursos: Number(totais.total_cursos),
        cursosPublicados: Number(totais.cursos_publicados),
        perguntasAtivas: Number(totais.perguntas_ativas),
        depoimentosPendentes: Number(totais.depoimentos_pendentes),
        cursoTop: grafico[0]?.curso || null,
        grafico: grafico.map((linha) => ({ curso: linha.curso, testes: Number(linha.testes) })),
        interessePorGrupo: interessePorGrupo.map((linha) => ({
          grupo: linha.grupo,
          testes: Number(linha.testes),
        })),
        pendentes,
      },
    });
  }),
);

module.exports = router;
