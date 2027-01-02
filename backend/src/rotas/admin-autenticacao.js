const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const env = require('../config/env');
const { ErroHttp, rota } = require('../util/erros');
const { texto } = require('../util/validacao');

const router = express.Router();

// POST /api/admin/login  { email, senha }
// A senha é comparada com o hash guardado no banco (bcrypt).
// Em caso de sucesso, devolve um token JWT para as rotas admin.
router.post(
  '/login',
  rota(async (req, res) => {
    const email = texto(req.body?.email, 'email', { maximo: 190 }).toLowerCase();
    const senha = texto(req.body?.senha, 'senha', { maximo: 200 });

    const [[admin]] = await pool.query(
      'SELECT id, nome, email, senha_hash, ativo FROM administradores WHERE email = ?',
      [email],
    );

    // Mensagem genérica de propósito: não revela se o e-mail existe.
    const senhaConfere = admin ? await bcrypt.compare(senha, admin.senha_hash) : false;
    if (!admin || !admin.ativo || !senhaConfere) {
      throw new ErroHttp(401, 'E-mail ou senha inválidos.');
    }

    await pool.query('UPDATE administradores SET ultimo_login_em = NOW() WHERE id = ?', [admin.id]);

    const token = jwt.sign(
      { nome: admin.nome, email: admin.email },
      env.jwtSegredo,
      { subject: String(admin.id), expiresIn: env.jwtExpiraEm },
    );

    res.json({
      token,
      administrador: { id: admin.id, nome: admin.nome, email: admin.email },
    });
  }),
);

module.exports = router;
