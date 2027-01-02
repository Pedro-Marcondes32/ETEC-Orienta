const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

function numero(valor, padrao) {
  const convertido = Number(valor);
  return Number.isFinite(convertido) && convertido > 0 ? convertido : padrao;
}

const env = {
  porta: numero(process.env.PORT, 3333),
  banco: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: numero(process.env.DB_PORT, 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'etec_orienta',
  },
  origensFrontend: (process.env.FRONTEND_URL || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((origem) => origem.trim())
    .filter(Boolean),
  jwtSegredo: process.env.JWT_SECRET || 'troque-este-segredo-do-etec-orienta',
  jwtExpiraEm: process.env.JWT_EXPIRA_EM || '8h',
};

module.exports = env;
