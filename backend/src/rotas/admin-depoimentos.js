const express = require('express');
const { pool } = require('../config/db');
const { naoEncontrado, rota } = require('../util/erros');
const { texto, opcao, idPositivo } = require('../util/validacao');
const { buscarDepoimentos } = require('../util/consultas');

const router = express.Router();

router.get(
  '/depoimentos',
  rota(async (req, res) => {
    const status = req.query.status
      ? opcao(req.query.status, 'status', ['pendente', 'aprovado', 'recusado'])
      : null;
    res.json({ depoimentos: await buscarDepoimentos({ status }) });
  }),
);

router.get(
  '/depoimentos/:id',
  rota(async (req, res) => {
    const [depoimento] = await buscarDepoimentos({ id: idPositivo(req.params.id) });
    if (!depoimento) throw naoEncontrado('Depoimento');
    res.json({ depoimento });
  }),
);

// Editar autor/texto/curso e/ou mudar o status (aprovar/recusar).
// Recusar pode guardar o motivo; aprovar limpa o motivo.
router.put(
  '/depoimentos/:id',
  rota(async (req, res) => {
    const id = idPositivo(req.params.id);
    const corpo = req.body || {};
    const [atual] = await buscarDepoimentos({ id });
    if (!atual) throw naoEncontrado('Depoimento');

    const autor = corpo.autor !== undefined ? texto(corpo.autor, 'autor', { maximo: 160 }) : atual.autor;
    const textoDepoimento =
      corpo.texto !== undefined ? texto(corpo.texto, 'texto', { maximo: 3000 }) : atual.texto;
    const status =
      corpo.status !== undefined
        ? opcao(corpo.status, 'status', ['pendente', 'aprovado', 'recusado'])
        : atual.status;
    let motivoRecusa =
      corpo.motivoRecusa !== undefined
        ? texto(corpo.motivoRecusa, 'motivoRecusa', { obrigatorio: false, maximo: 500 })
        : atual.motivoRecusa || null;
    if (status === 'aprovado') motivoRecusa = null;

    let cursoId = atual.cursoId;
    if (corpo.cursoSlug) {
      const [[curso]] = await pool.query('SELECT id FROM cursos WHERE slug = ?', [
        texto(corpo.cursoSlug, 'cursoSlug', { maximo: 120 }),
      ]);
      if (!curso) throw naoEncontrado('Curso');
      cursoId = curso.id;
    } else if (corpo.cursoId) {
      cursoId = idPositivo(corpo.cursoId, 'cursoId');
    }

    const moderou = status !== atual.status;
    await pool.query(
      `UPDATE depoimentos
          SET autor = ?, texto = ?, curso_id = ?, status = ?, motivo_recusa = ?,
              moderado_em = IF(? = 1, NOW(), moderado_em),
              moderado_por_id = IF(? = 1, ?, moderado_por_id)
        WHERE id = ?`,
      [autor, textoDepoimento, cursoId, status, motivoRecusa, moderou ? 1 : 0, moderou ? 1 : 0, req.admin.id, id],
    );

    const [atualizado] = await buscarDepoimentos({ id });
    res.json({ depoimento: atualizado });
  }),
);

router.patch(
  '/depoimentos/:id/aprovar',
  rota(async (req, res) => {
    req.body = { ...(req.body || {}), status: 'aprovado' };
    // Reaproveita a lógica do PUT chamando o próximo handler da pilha
    // seria confuso; aqui a atualização é direta e curta.
    const id = idPositivo(req.params.id);
    const [resultado] = await pool.query(
      `UPDATE depoimentos
          SET status = 'aprovado', motivo_recusa = NULL, moderado_em = NOW(), moderado_por_id = ?
        WHERE id = ?`,
      [req.admin.id, id],
    );
    if (!resultado.affectedRows) throw naoEncontrado('Depoimento');
    const [depoimento] = await buscarDepoimentos({ id });
    res.json({ depoimento });
  }),
);

router.patch(
  '/depoimentos/:id/recusar',
  rota(async (req, res) => {
    const id = idPositivo(req.params.id);
    const motivo = texto(req.body?.motivoRecusa, 'motivoRecusa', { obrigatorio: false, maximo: 500 });
    const [resultado] = await pool.query(
      `UPDATE depoimentos
          SET status = 'recusado', motivo_recusa = ?, moderado_em = NOW(), moderado_por_id = ?
        WHERE id = ?`,
      [motivo, req.admin.id, id],
    );
    if (!resultado.affectedRows) throw naoEncontrado('Depoimento');
    const [depoimento] = await buscarDepoimentos({ id });
    res.json({ depoimento });
  }),
);

router.delete(
  '/depoimentos/:id',
  rota(async (req, res) => {
    const [resultado] = await pool.query('DELETE FROM depoimentos WHERE id = ?', [
      idPositivo(req.params.id),
    ]);
    if (!resultado.affectedRows) throw naoEncontrado('Depoimento');
    res.json({ mensagem: 'Depoimento excluído.' });
  }),
);

module.exports = router;
