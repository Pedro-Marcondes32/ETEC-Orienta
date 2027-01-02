# ETEC-Orienta

Site de recomendação de cursos da **ETEC Monsenhor Antônio Magliano
(ETEC MAM)**, em Garça/SP: quiz vocacional, lista e detalhe de cursos,
comparador, simulador de nota e painel admin (cursos, perguntas,
depoimentos e relatório de testes).

O projeto tem três partes que rodam juntas:

- **Front** (esta pasta): React + Vite, em `http://localhost:5173`
- **Backend** (pasta `backend`): Node.js + Express, em `http://localhost:3333`
- **Banco** (MySQL do XAMPP): banco `etec_orienta`, criado pelo script
  `backend/database/etec-orienta-banco.sql`

## Como rodar tudo no seu PC

Pré-requisitos: Node.js 20+ e XAMPP instalado.

1. **Banco:** abra o XAMPP e inicie **Apache + MySQL**. Se ainda não
   criou o banco, abra `localhost/phpmyadmin`, aba **SQL**, cole o
   script `backend/database/etec-orienta-banco.sql` inteiro e clique
   em **Executar**.
2. **Backend:** num terminal, entre na pasta `backend` e rode:

   ```bash
   npm install
   ```

   Copie `backend/.env.example` para `backend/.env` (os padrões já são
   os do XAMPP; troque o `JWT_SECRET` por um texto longo qualquer).
   Na primeira vez, crie seu administrador:

   ```bash
   npm run criar-admin
   npm run dev
   ```

   Teste no navegador: `http://localhost:3333/api/saude` deve responder
   `{"status":"ok","banco":"conectado"}`.
3. **Front:** em outro terminal, na pasta raiz do projeto:

   ```bash
   npm install
   npm run dev
   ```

   Abra `http://localhost:5173`. O front fala com a API em
   `http://localhost:3333` por padrão; para trocar, copie
   `.env.example` para `.env` e ajuste `VITE_API_URL`.

Se o backend ou o MySQL estiverem desligados, o site mostra uma tela
explicando o que ligar, em vez de quebrar.

## Painel admin

Entre em `/login` com o e-mail e a senha criados no `criar-admin`.
O login é de verdade: a API confere a senha no banco (guardada com
hash) e devolve um token, que fica no navegador para manter a sessão
ao recarregar a página. O botão **Sair** apaga esse token.

Tudo que o painel altera (cursos, perguntas, depoimentos) é salvo no
banco e reflete nas telas públicas. Testes do quiz e depoimentos
enviados pelo site também entram no banco.

Mais detalhes das rotas da API no `backend/README.md`.

## Publicar na internet (deploy)

Front na **Vercel**, backend + banco MySQL numa hospedagem
(Railway/Render). O passo a passo completo, na ordem certa e com os
cuidados de senha, está no [`DEPLOY.md`](DEPLOY.md).
