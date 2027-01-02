const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { ErroHttp } = require('../util/erros');

// Protege as rotas /api/admin/* (menos o login).
// O front deve enviar: Authorization: Bearer <token>
function exigirAdmin(req, res, next) {
  const cabecalho = req.get('authorization') || '';
  const [tipo, token] = cabecalho.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return next(new ErroHttp(401, 'Faça login como administrador para continuar.'));
  }

  try {
    const dados = jwt.verify(token, env.jwtSegredo);
    req.admin = { id: dados.sub, nome: dados.nome, email: dados.email };
    return next();
  } catch {
    return next(new ErroHttp(401, 'Sessão inválida ou expirada. Faça login novamente.'));
  }
}

module.exports = { exigirAdmin };
