const app = require('./app');
const env = require('./config/env');
const { testarConexao } = require('./config/db');

async function iniciar() {
  if (env.jwtSegredo === 'troque-este-segredo-do-etec-orienta') {
    console.warn('Aviso: JWT_SECRET ainda é o valor de exemplo. Troque no arquivo .env.');
  }

  try {
    await testarConexao();
    console.log(`Banco "${env.banco.database}" conectado em ${env.banco.host}:${env.banco.port}.`);
  } catch (erro) {
    console.warn('Aviso: não consegui conectar ao MySQL agora.');
    console.warn('Confira se o MySQL do XAMPP está ligado, se o script do banco foi executado e se o .env está correto.');
    console.warn(`Detalhe: ${erro.code || erro.message}`);
  }

  app.listen(env.porta, () => {
    console.log(`API do ETEC-Orienta rodando em http://localhost:${env.porta}`);
    console.log(`Teste rápido: http://localhost:${env.porta}/api/saude`);
  });
}

iniciar();
