const { ErroHttp } = require('./erros');

function texto(valor, campo, { obrigatorio = true, maximo = 500 } = {}) {
  if (valor === undefined || valor === null || String(valor).trim() === '') {
    if (obrigatorio) throw new ErroHttp(400, `O campo "${campo}" é obrigatório.`);
    return null;
  }
  const limpo = String(valor).trim();
  if (limpo.length > maximo) {
    throw new ErroHttp(400, `O campo "${campo}" deve ter no máximo ${maximo} caracteres.`);
  }
  return limpo;
}

function inteiro(valor, campo, { obrigatorio = false, minimo, maximo } = {}) {
  if (valor === undefined || valor === null || valor === '') {
    if (obrigatorio) throw new ErroHttp(400, `O campo "${campo}" é obrigatório.`);
    return null;
  }
  const numero = Number(valor);
  if (!Number.isInteger(numero)) {
    throw new ErroHttp(400, `O campo "${campo}" deve ser um número inteiro.`);
  }
  if (minimo !== undefined && numero < minimo) {
    throw new ErroHttp(400, `O campo "${campo}" deve ser no mínimo ${minimo}.`);
  }
  if (maximo !== undefined && numero > maximo) {
    throw new ErroHttp(400, `O campo "${campo}" deve ser no máximo ${maximo}.`);
  }
  return numero;
}

function decimal(valor, campo, { obrigatorio = false, minimo, maximo } = {}) {
  if (valor === undefined || valor === null || valor === '') {
    if (obrigatorio) throw new ErroHttp(400, `O campo "${campo}" é obrigatório.`);
    return null;
  }
  const numero = Number(String(valor).replace(',', '.'));
  if (!Number.isFinite(numero)) {
    throw new ErroHttp(400, `O campo "${campo}" deve ser um número.`);
  }
  if (minimo !== undefined && numero < minimo) {
    throw new ErroHttp(400, `O campo "${campo}" deve ser no mínimo ${minimo}.`);
  }
  if (maximo !== undefined && numero > maximo) {
    throw new ErroHttp(400, `O campo "${campo}" deve ser no máximo ${maximo}.`);
  }
  return numero;
}

function booleano(valor, padrao = false) {
  if (valor === undefined || valor === null || valor === '') return padrao;
  if (typeof valor === 'boolean') return valor;
  if (valor === 1 || valor === '1' || valor === 'true') return true;
  if (valor === 0 || valor === '0' || valor === 'false') return false;
  throw new ErroHttp(400, 'Um campo de sim/não recebeu um valor inválido.');
}

function opcao(valor, campo, permitidas, padrao) {
  const escolhido = valor === undefined || valor === null || valor === '' ? padrao : valor;
  if (!permitidas.includes(escolhido)) {
    throw new ErroHttp(400, `O campo "${campo}" deve ser um destes: ${permitidas.join(', ')}.`);
  }
  return escolhido;
}

function idPositivo(valor, campo = 'id') {
  return inteiro(valor, campo, { obrigatorio: true, minimo: 1 });
}

function gerarSlug(nome) {
  return String(nome)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

module.exports = { texto, inteiro, decimal, booleano, opcao, idPositivo, gerarSlug };
