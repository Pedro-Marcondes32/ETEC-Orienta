const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

function numero(valor, padrao) {
  const convertido = Number(valor);
  return Number.isFinite(convertido) && convertido > 0 ? convertido : padrao;
}

function verdade(valor) {
  return ['1', 'true', 'sim', 'yes'].includes(String(valor || '').trim().toLowerCase());
}

// Em produção (hospedagem), NODE_ENV=production. Localmente, sem essa
// variável, o comportamento continua o do XAMPP de sempre.
const producao = process.env.NODE_ENV === 'production';

// Algumas hospedagens entregam a conexão pronta numa URL só
// (DATABASE_URL ou MYSQL_URL). Se ela existir, ela manda; senão,
// valem as variáveis separadas DB_HOST, DB_PORT etc.
function bancoDaUrl() {
  const bruto = process.env.DATABASE_URL || process.env.MYSQL_URL;
  if (!bruto) return null;
  try {
    const url = new URL(bruto);
    return {
      host: url.hostname,
      port: numero(url.port, 3306),
      user: decodeURIComponent(url.username || 'root'),
      password: decodeURIComponent(url.password || ''),
      database: decodeURIComponent(url.pathname.replace(/^\//, '')) || 'etec_orienta',
    };
  } catch {
    throw new Error('DATABASE_URL/MYSQL_URL inválida. Confira a URL de conexão do banco na hospedagem.');
  }
}

const banco = bancoDaUrl() || {
  host: process.env.DB_HOST || '127.0.0.1',
  port: numero(process.env.DB_PORT, 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'etec_orienta',
};

// Bancos online costumam exigir conexão criptografada (SSL/TLS).
// Ligue com DB_SSL=true se a hospedagem pedir. No XAMPP local, deixe desligado.
if (verdade(process.env.DB_SSL)) {
  banco.ssl = { rejectUnauthorized: !verdade(process.env.DB_SSL_INSEGURO) };
}

// CORS: FRONTEND_URL aceita vários endereços separados por vírgula
// (o domínio da Vercel em produção). O localhost do Vite fica sempre
// liberado para o desenvolvimento não quebrar.
const origensFrontend = [
  ...new Set(
    [
      ...(process.env.FRONTEND_URL || '').split(','),
      'http://localhost:5173',
      'http://127.0.0.1:5173',
    ]
      .map((origem) => origem.trim().replace(/\/$/, ''))
      .filter(Boolean),
  ),
];

// O segredo que assina o login do admin. Localmente existe um valor de
// exemplo para não travar o estudo; em produção ele é OBRIGATÓRIO e o
// servidor se recusa a subir sem um segredo de verdade.
const SEGREDO_EXEMPLO = 'troque-este-segredo-do-etec-orienta';
const jwtSegredo = process.env.JWT_SECRET || (producao ? '' : SEGREDO_EXEMPLO);
if (producao && (!jwtSegredo || jwtSegredo === SEGREDO_EXEMPLO || jwtSegredo.length < 32)) {
  throw new Error(
    'JWT_SECRET obrigatório em produção: defina na hospedagem um texto longo e secreto (32+ caracteres), diferente do valor de exemplo.',
  );
}

const env = {
  producao,
  // A hospedagem informa a porta em PORT; localmente fica 3333.
  porta: numero(process.env.PORT, 3333),
  banco,
  origensFrontend,
  jwtSegredo,
  jwtSegredoEhExemplo: jwtSegredo === SEGREDO_EXEMPLO,
  jwtExpiraEm: process.env.JWT_EXPIRA_EM || '8h',
};

module.exports = env;
