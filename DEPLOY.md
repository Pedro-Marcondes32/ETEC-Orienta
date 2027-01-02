# Como publicar o ETEC-Orienta (deploy)

O projeto tem **três peças**, e cada uma mora num lugar:

| Peça | Onde publica | Para quê |
| --- | --- | --- |
| Front (React + Vite) | **Vercel** | O site que as pessoas abrem |
| Backend (Node + Express) | **Railway** ou **Render** | A API que o site chama |
| Banco (MySQL) | **Railway** ou outro MySQL online | Onde os dados ficam salvos |

A Vercel não hospeda MySQL, e o MySQL do XAMPP só existe no seu PC —
por isso o banco e o backend vão para uma hospedagem separada.
O código já está preparado: `vercel.json` na raiz, backend lendo
tudo por variáveis de ambiente e modelos em `.env.example`.

> **Ordem importa:** banco → backend → front → fechar o CORS.
> Assim, quando o front subir, a API já está no ar para ele chamar.

---

## 1. Banco MySQL online

1. Crie uma conta no [Railway](https://railway.app) (dá para entrar
   com o GitHub) e crie um projeto novo.
2. Dentro do projeto, adicione um banco **MySQL**
   (**New → Database → MySQL**).
3. Abra o serviço do MySQL e anote os dados de conexão que ele mostra:
   host, porta, usuário, senha e nome do banco. **Guarde a senha num
   lugar seguro** — ela é sua, de controle total do projeto.
4. Importe a estrutura e os dados iniciais: rode o script
   `backend/database/etec-orienta-banco.sql` nesse banco online.
   Jeitos de fazer:
   - pela aba de consulta/query do próprio Railway, colando o script; ou
   - pelo **MySQL Workbench** no seu PC, conectando com os dados do
     passo 3 e executando o arquivo do script.
5. Confira: devem existir **10 tabelas** e a tabela `cursos` com
   **14 cursos**.

> ⚠️ Rodar o script de novo restaura os dados iniciais por cima dos
> registros de exemplo. Depois que o site estiver no ar com dados
> reais, não rode o script outra vez sem pensar.

## 2. Backend na hospedagem

1. No mesmo projeto do Railway, adicione um serviço a partir do
   GitHub: **New → GitHub Repo → `ETEC-Orienta`**.
2. Nas configurações do serviço, aponte a **Root Directory** (pasta
   raiz) para `backend`. O comando de início é `npm start`
   (a hospedagem costuma detectar sozinha).
3. Cadastre as **variáveis de ambiente** do serviço
   (aba **Variables**), usando os dados do banco do passo 1:

   | Variável | Valor |
   | --- | --- |
   | `NODE_ENV` | `production` |
   | `DB_HOST` | host do MySQL online |
   | `DB_PORT` | porta do MySQL online |
   | `DB_USER` | usuário do MySQL online |
   | `DB_PASSWORD` | senha do MySQL online |
   | `DB_NAME` | nome do banco (ex.: `etec_orienta`) |
   | `JWT_SECRET` | um texto longo e secreto inventado por você (32+ caracteres) |
   | `FRONTEND_URL` | por enquanto `http://localhost:5173`; você troca no passo 4 |

   - Se a hospedagem entregar uma URL de conexão pronta
     (`DATABASE_URL` ou `MYSQL_URL`), pode usar só ela no lugar das
     variáveis `DB_*`.
   - Se o banco online exigir conexão criptografada, adicione
     `DB_SSL=true`.
   - **Não** cadastre `PORT`: a hospedagem informa a porta sozinha e
     o backend já lê essa variável.
   - Em produção o backend **se recusa a subir** sem um `JWT_SECRET`
     de verdade — é de propósito, para ninguém publicar com o
     segredo de exemplo.
4. Gere o domínio público do serviço
   (**Settings → Networking → Generate Domain**) e anote a URL,
   algo como `https://etec-orienta-api.up.railway.app`.
5. Teste no navegador: abra `SUA-URL-DA-API/api/saude`.
   Tem que responder `{"status":"ok","banco":"conectado"}`.
   Se responder erro de banco, confira as variáveis `DB_*`.

> Usando **Render** em vez de Railway, a ideia é a mesma: Web Service
> a partir do GitHub, Root Directory `backend`, Build Command
> `npm install`, Start Command `npm start`, mesmas variáveis.

## 3. Criar o administrador no banco online

O login do painel precisa de um admin **no banco online** (o que você
criou no XAMPP fica só no seu PC). No seu computador:

1. Na pasta `backend`, copie `.env.example` para `.env` e preencha
   com os dados do **banco online** (passo 1).
2. Rode:

   ```bash
   npm install
   npm run criar-admin
   ```

   O script mostra em qual banco vai criar (confira se é o online),
   pede nome, e-mail e senha — a senha não aparece na tela e só o
   hash criptografado vai para o banco.
3. Depois, se quiser voltar a desenvolver local, restaure o `.env`
   com os valores do XAMPP.

## 4. Front na Vercel

1. Entre em [vercel.com](https://vercel.com) com a sua conta do
   GitHub.
2. **Add New → Project** e importe o repositório `ETEC-Orienta`.
3. A Vercel detecta o Vite sozinha (build `npm run build`, saída
   `dist`). O `vercel.json` do projeto já cuida para atualizar a
   página em `/cursos`, `/admin` etc. não dar erro 404.
4. **Antes de clicar em Deploy**, abra **Environment Variables** e
   cadastre:

   | Variável | Valor |
   | --- | --- |
   | `VITE_API_URL` | a URL pública da API (passo 2), sem barra no final |

5. Clique em **Deploy** e anote o endereço do site, algo como
   `https://etec-orienta.vercel.app`.

## 5. Fechar o CORS

O backend só aceita chamadas dos endereços listados em
`FRONTEND_URL`. Agora que o site tem endereço:

1. Volte ao serviço do backend na hospedagem e troque
   `FRONTEND_URL` pelo domínio da Vercel, ex.:
   `https://etec-orienta.vercel.app`
   (pode listar vários separados por vírgula; o `localhost:5173`
   do desenvolvimento já fica liberado sempre).
2. A hospedagem reinicia o backend sozinha ao salvar a variável.

## 6. Testar tudo publicado

- [ ] `SUA-URL-DA-API/api/saude` responde banco conectado
- [ ] O site abre no celular e lista os cursos vindos do banco online
- [ ] Atualizar a página em `/cursos` e `/admin` não dá 404
- [ ] O quiz vocacional completa e o teste aparece no relatório
- [ ] Login em `/login` com o admin criado no passo 3
- [ ] Editar um curso no painel reflete na página pública
- [ ] Enviar um depoimento, aprovar no painel e ver no site

A partir daí, cada push na branch `main` republica o front na Vercel
(e o backend na hospedagem) automaticamente.

---

## Cuidados importantes

- **Segredo nunca vai em variável `VITE_`.** Tudo que começa com
  `VITE_` é entregue ao navegador de qualquer visitante. Senha de
  banco e `JWT_SECRET` existem **só** nas variáveis do backend.
- **Nunca commite o arquivo `.env`** (ele já está no `.gitignore`).
  No GitHub ficam só os modelos `.env.example`, sem valores reais.
- **Guarde suas senhas** (banco online, `JWT_SECRET`, admin do
  painel) num lugar seguro seu. Quem tem essas senhas tem o
  controle total do projeto — e é você.
- **Plano gratuito dorme:** serviços gratuitos costumam "dormir"
  quando ninguém usa por um tempo. O primeiro acesso depois disso
  pode demorar alguns segundos (o site avisa para esperar e tentar
  de novo). Isso é normal e não é erro do projeto.
- **Nada pago sem você decidir:** os passos acima cabem nos planos
  gratuitos/uso pessoal. Se alguma tela pedir cartão ou upgrade,
  pare e avalie antes — publicar não exige pagar.
- **Banco online ≠ XAMPP:** depois de publicado, o site usa o banco
  online. O XAMPP continua servindo para desenvolver no seu PC;
  dados cadastrados num não aparecem no outro.
