const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const { exigirAdmin } = require('./middleware/autenticacao');
const { tratarErros } = require('./util/erros');
const rotasPublicas = require('./rotas/publicas');
const rotasAdminAutenticacao = require('./rotas/admin-autenticacao');
const rotasAdminCursos = require('./rotas/admin-cursos');
const rotasAdminPerguntas = require('./rotas/admin-perguntas');
const rotasAdminDepoimentos = require('./rotas/admin-depoimentos');
const rotasAdminRelatorio = require('./rotas/admin-relatorio');

const app = express();

app.disable('x-powered-by');
app.use(
  cors({
    origin(origem, callback) {
      // Requisições sem Origin (curl, Postman) são aceitas.
      if (!origem || env.origensFrontend.includes(origem)) return callback(null, true);
      return callback(new Error('Origem não permitida pelo CORS.'));
    },
  }),
);
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.json({
    nome: 'API do ETEC-Orienta',
    saude: '/api/saude',
    documentacao: 'Veja o README.md da pasta backend.',
  });
});

app.use('/api', rotasPublicas);
app.use('/api/admin', rotasAdminAutenticacao);

// Daqui para baixo, tudo exige login de administrador.
app.use('/api/admin', exigirAdmin, rotasAdminCursos);
app.use('/api/admin', exigirAdmin, rotasAdminPerguntas);
app.use('/api/admin', exigirAdmin, rotasAdminDepoimentos);
app.use('/api/admin', exigirAdmin, rotasAdminRelatorio);

app.use((req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada.' });
});
app.use(tratarErros);

module.exports = app;
