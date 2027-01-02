const app = require('./app');
const env = require('./config/env');
const { testarConexao } = require('./config/db');

async function iniciar() {
  if (env.jwtSegredoEhExemplo) {
    console.warn('Aviso: JWT_SECRET ainda é o valor de exemplo. Troque no arquivo .env.');
  }

  try {
    await testarConexao();
    console.log(`Banco "${env.banco.database}" conectado em ${env.banco.host}:${env.banco.port}.`);
  } catch (erro) {
    console.warn('Aviso: não consegui conectar ao MySQL agora.');
    console.warn(
      env.producao
        ? 'Confira as variáveis do banco na hospedagem (DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME ou DATABASE_URL) e se o script do banco foi importado.'
        : 'Confira se o MySQL do XAMPP está ligado, se o script do banco foi executado e se o .env está correto.',
    );
    console.warn(`Detalhe: ${erro.code || erro.message}`);
  }

  // 0.0.0.0 = aceita conexões de fora do contêiner/máquina, como a
  // hospedagem espera. Localmente continua acessível em localhost.
  app.listen(env.porta, '0.0.0.0', () => {
    console.log(`API do ETEC-Orienta rodando na porta ${env.porta} (${env.producao ? 'produção' : 'desenvolvimento'}).`);
    console.log(`Teste rápido: http://localhost:${env.porta}/api/saude`);
  });
}

iniciar();
