# Backend do ETEC-Orienta

API em **Node.js + Express** ligada ao banco **MySQL/MariaDB** do XAMPP.
O front React já usa esta API: cursos, perguntas, depoimentos, testes
e o painel admin leem e salvam no banco através dela. O passo a passo
completo (banco + backend + front) está no `README.md` da raiz.

## Como rodar no seu PC (XAMPP)

Pré-requisitos: Node.js 20+, XAMPP instalado e o script do banco já executado.

1. Abra o XAMPP e inicie **Apache + MySQL**.
2. Se ainda não criou o banco: abra `localhost/phpmyadmin`, aba **SQL**,
   cole o script `database/etec-orienta-banco.sql` (nesta pasta `backend`)
   inteiro e clique em **Executar**.
3. Nesta pasta `backend`, instale as dependências:

   ```bash
   npm install
   ```

4. Copie `.env.example` para `.env`. Os valores padrão já são os do XAMPP
   (usuário `root`, sem senha, banco `etec_orienta`). **Troque o `JWT_SECRET`**
   por um texto longo qualquer inventado por você.
5. Crie o primeiro administrador (a senha não aparece na tela e só o
   hash criptografado vai para o banco):

   ```bash
   npm run criar-admin
   ```

6. Suba a API:

   ```bash
   npm run dev
   ```

7. Teste no navegador: `http://localhost:3333/api/saude`
   Deve responder `{"status":"ok","banco":"conectado"}`.

O front (Vite) continua rodando separado, em `http://localhost:5173`,
e o CORS já está liberado para ele (ajustável em `FRONTEND_URL` no `.env`).

## Estrutura

```text
backend/
  package.json          scripts: dev, start, criar-admin
  .env.example          modelo de configuração (copiar para .env)
  scripts/
    criar-admin.js      cria/atualiza o administrador com senha em hash
  src/
    server.js           sobe o servidor e testa a conexão com o banco
    app.js              monta o Express, CORS e as rotas
    config/
      env.js            lê o .env
      db.js             pool de conexões com o MySQL (mysql2)
    middleware/
      autenticacao.js   exige token JWT nas rotas admin
    rotas/
      publicas.js           rotas do site público
      admin-autenticacao.js login do administrador
      admin-cursos.js       CRUD de cursos + grade curricular
      admin-perguntas.js    CRUD de perguntas/alternativas/pontos + reordenar
      admin-depoimentos.js  moderação de depoimentos
      admin-relatorio.js    relatório de testes + números do dashboard
    util/
      consultas.js      buscas que montam cursos/perguntas/testes completos
      formatadores.js   banco (snake_case) -> front (camelCase)
      validacao.js      validações de entrada
      erros.js          erros em JSON, em pt-BR
```

## Rotas

### Públicas

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/api/saude` | Diz se a API e o banco estão de pé |
| GET | `/api/configuracoes` | Dados institucionais da ETEC MAM |
| GET | `/api/cursos` | Cursos publicados, com grade e depoimentos aprovados |
| GET | `/api/cursos/:slug` | Um curso publicado pelo slug |
| GET | `/api/perguntas` | Perguntas ativas do quiz, com alternativas e pontos por slug |
| POST | `/api/testes` | Registra um quiz concluído (`cursoSlug`, `compatibilidade`, `respostas`) |
| POST | `/api/depoimentos` | Envia depoimento (`cursoSlug`, `autor`, `texto`); entra como pendente |

### Admin

Login: `POST /api/admin/login` com `{ "email": "...", "senha": "..." }`
devolve `{ token, administrador }`. Nas demais rotas admin, envie o cabeçalho
`Authorization: Bearer <token>`.

| Método | Rota | O que faz |
| --- | --- | --- |
| GET | `/api/admin/dashboard` | Totais, curso top, gráfico, interesse por grupo, pendentes |
| GET/POST | `/api/admin/cursos` | Lista todos (incl. rascunho) / cria curso com grade |
| GET/PUT/DELETE | `/api/admin/cursos/:id` | Detalha / edita (grade substituída) / exclui |
| GET/POST | `/api/admin/perguntas` | Lista todas / cria com alternativas e pontos |
| GET/PUT/DELETE | `/api/admin/perguntas/:id` | Detalha / edita / exclui |
| PATCH | `/api/admin/perguntas/:id/mover` | Sobe/desce (`{ "direcao": -1 }` ou `1`) |
| PUT | `/api/admin/perguntas-ordem` | Nova ordem completa (`{ "ids": [...] }`) |
| GET | `/api/admin/depoimentos?status=pendente` | Lista por status (`pendente`, `aprovado`, `recusado`) |
| GET/PUT/DELETE | `/api/admin/depoimentos/:id` | Detalha / edita e modera / exclui |
| PATCH | `/api/admin/depoimentos/:id/aprovar` | Aprova e publica |
| PATCH | `/api/admin/depoimentos/:id/recusar` | Recusa (aceita `motivoRecusa`) |
| GET | `/api/admin/testes?de=&ate=&cursoSlug=` | Relatório com filtros e respostas |

Os campos seguem o formato do front (`nomeCompleto`, `duracaoSemestres`,
`candidatosVaga`, `opcoes` com `pontos: { "slug-do-curso": peso }` etc.).
Erros voltam em JSON: `{ "erro": "mensagem em português" }`.

## Exemplos rápidos (curl)

```bash
curl http://localhost:3333/api/saude
curl http://localhost:3333/api/cursos
curl -X POST http://localhost:3333/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"voce@exemplo.com","senha":"sua-senha"}'
curl http://localhost:3333/api/admin/dashboard \
  -H "Authorization: Bearer COLE_O_TOKEN_AQUI"
```

## Observações

- Senha de admin **nunca** fica em texto puro: o banco guarda só o hash bcrypt.
- Não commite o arquivo `.env` (ele já está no `.gitignore` desta pasta).
- Concorrência, notas do simulador, depoimentos e testes de exemplo continuam
  sendo dados ilustrativos, como no site atual.
