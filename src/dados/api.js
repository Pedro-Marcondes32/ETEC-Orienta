// Cliente da API do ETEC-Orienta (backend Node + Express).
// A URL base pode ser trocada no arquivo .env do front:
//   VITE_API_URL=http://localhost:3333
// Sem .env, usa o padrão local do backend.
const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3333').replace(/\/$/, '');

const CHAVE_TOKEN = 'etec-orienta-admin-token';
const CHAVE_ADMIN = 'etec-orienta-admin';

export const MENSAGEM_API_FORA = BASE.includes('localhost') || BASE.includes('127.0.0.1')
  ? 'Não consegui falar com o servidor (API). Confira se o MySQL do XAMPP está ligado ' +
    'e se o backend está rodando: abra um terminal na pasta backend e rode npm run dev.'
  : 'Não consegui falar com o servidor (API). Ele pode estar acordando na hospedagem ' +
    'gratuita — espere alguns segundos e tente de novo.';

export function lerToken() {
  try {
    return localStorage.getItem(CHAVE_TOKEN);
  } catch {
    return null;
  }
}

export function lerAdministrador() {
  try {
    const bruto = localStorage.getItem(CHAVE_ADMIN);
    return bruto ? JSON.parse(bruto) : null;
  } catch {
    return null;
  }
}

// O token do login fica guardado no navegador (localStorage) para o
// painel continuar aberto ao recarregar a página. Sair apaga o token.
export function guardarSessao(token, administrador) {
  try {
    localStorage.setItem(CHAVE_TOKEN, token);
    localStorage.setItem(CHAVE_ADMIN, JSON.stringify(administrador));
  } catch {
    // Sem localStorage a sessão dura só até recarregar a página.
  }
}

export function limparSessao() {
  try {
    localStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem(CHAVE_ADMIN);
  } catch {
    // Nada a limpar.
  }
}

export async function requisitar(caminho, { metodo = 'GET', corpo, token } = {}) {
  let resposta;
  try {
    resposta = await fetch(`${BASE}${caminho}`, {
      method: metodo,
      headers: {
        ...(corpo !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    const erro = new Error(MENSAGEM_API_FORA);
    erro.apiFora = true;
    throw erro;
  }

  let dados = null;
  try {
    dados = await resposta.json();
  } catch {
    dados = null;
  }

  if (!resposta.ok) {
    const erro = new Error(
      dados?.erro || `O servidor respondeu com erro (${resposta.status}). Tente de novo.`,
    );
    erro.status = resposta.status;
    throw erro;
  }
  return dados;
}
