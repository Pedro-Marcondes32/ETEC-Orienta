const mysql = require('mysql2/promise');
const env = require('./env');

// Um pool reaproveita conexões: é o jeito normal de uma API
// conversar com o MySQL/MariaDB sem abrir uma conexão por rota.
const pool = mysql.createPool({
  ...env.banco,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  decimalNumbers: true,
});

async function testarConexao() {
  const [linhas] = await pool.query('SELECT 1 AS ok');
  return linhas[0]?.ok === 1;
}

module.exports = { pool, testarConexao };
