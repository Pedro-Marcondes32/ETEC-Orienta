class ErroHttp extends Error {
  constructor(status, mensagem) {
    super(mensagem);
    this.status = status;
  }
}

function naoEncontrado(recurso = 'Registro') {
  return new ErroHttp(404, `${recurso} não encontrado.`);
}

// Evita repetir try/catch em todas as rotas assíncronas.
function rota(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

function tratarErros(erro, req, res, next) {
  if (res.headersSent) return next(erro);

  if (erro instanceof ErroHttp) {
    return res.status(erro.status).json({ erro: erro.message });
  }
  if (erro?.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ erro: 'Já existe um registro com esse valor único (slug ou e-mail).' });
  }
  if (erro?.code === 'ER_NO_REFERENCED_ROW_2' || erro?.code === 'ER_NO_REFERENCED_ROW') {
    return res.status(400).json({ erro: 'Um dos registros relacionados não existe no banco.' });
  }
  if (erro?.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'O corpo da requisição não é um JSON válido.' });
  }

  console.error(erro);
  return res.status(500).json({ erro: 'Erro interno do servidor.' });
}

module.exports = { ErroHttp, naoEncontrado, rota, tratarErros };
