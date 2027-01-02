const readline = require('node:readline');
const bcrypt = require('bcryptjs');
const env = require('../src/config/env');
const { pool } = require('../src/config/db');

// Cria (ou atualiza a senha de) um administrador.
// Uso: npm run criar-admin
// A senha é digitada sem aparecer na tela e só o hash vai ao banco.

function perguntar(rl, pergunta) {
  return new Promise((resolve) => rl.question(pergunta, resolve));
}

function perguntarSenha(pergunta) {
  return new Promise((resolve) => {
    const entrada = process.stdin;
    const saida = process.stdout;
    if (!entrada.isTTY) {
      const rl = readline.createInterface({ input: entrada, output: saida });
      rl.question(pergunta, (resposta) => {
        rl.close();
        resolve(resposta);
      });
      return;
    }
    saida.write(pergunta);
    entrada.setRawMode(true);
    entrada.resume();
    entrada.setEncoding('utf8');
    let senha = '';
    const aoDigitar = (tecla) => {
      if (tecla === '\r' || tecla === '\n') {
        entrada.setRawMode(false);
        entrada.pause();
        entrada.removeListener('data', aoDigitar);
        saida.write('\n');
        resolve(senha);
      } else if (tecla === '\u0003') {
        entrada.setRawMode(false);
        process.exit(130);
      } else if (tecla === '\u007f' || tecla === '\b') {
        senha = senha.slice(0, -1);
      } else {
        senha += tecla;
      }
    };
    entrada.on('data', aoDigitar);
  });
}

async function main() {
  // Mostra em qual banco o admin vai ser criado (sem mostrar senha),
  // para não criar no banco errado ao apontar para a hospedagem.
  console.log(`Banco alvo: ${env.banco.database} em ${env.banco.host}:${env.banco.port}`);
  // Também aceita variáveis de ambiente, útil para testes automatizados:
  // ADMIN_NOME, ADMIN_EMAIL e ADMIN_SENHA.
  let nome = process.env.ADMIN_NOME;
  let email = process.env.ADMIN_EMAIL;
  let senha = process.env.ADMIN_SENHA;

  if (!nome || !email) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    if (!nome) nome = await perguntar(rl, 'Nome do administrador: ');
    if (!email) email = await perguntar(rl, 'E-mail de login: ');
    rl.close();
  }
  if (!senha) {
    senha = await perguntarSenha('Senha (não aparece na tela): ');
    const confirmacao = await perguntarSenha('Repita a senha: ');
    if (senha !== confirmacao) throw new Error('As senhas não conferem. Nada foi gravado.');
  }

  nome = String(nome).trim();
  email = String(email).trim().toLowerCase();
  if (!nome || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Informe um nome e um e-mail válido.');
  }
  if (!senha || senha.length < 8) {
    throw new Error('A senha deve ter pelo menos 8 caracteres.');
  }

  const senhaHash = await bcrypt.hash(senha, 12);
  await pool.query(
    `INSERT INTO administradores (nome, email, senha_hash, ativo)
     VALUES (?, ?, ?, 1)
     ON DUPLICATE KEY UPDATE nome = VALUES(nome), senha_hash = VALUES(senha_hash), ativo = 1`,
    [nome, email, senhaHash],
  );
  console.log(`Administrador "${nome}" (${email}) criado/atualizado com sucesso.`);
}

main()
  .catch((erro) => {
    console.error(`Erro: ${erro.message}`);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
