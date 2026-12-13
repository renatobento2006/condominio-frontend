# Registo de Uso de Inteligência Artificial

**Projeto:** CondoGest — Front-end para a API de Gestão de Condomínios
**Unidade curricular:** Programação Web (Front-End) · 2026/2027
**Aluno:** Renato Bento (A049088)
**Nível de IA do projeto:** 3 (é permitido usar IA para gerar ou corrigir código, que deve ser revisto, testado e compreendido)

## Ferramentas utilizadas

| Ferramenta | Modelo | Para quê |
|---|---|---|
| Claude Code (app Claude para desktop) | Claude Opus 5.5 | Gerar código, rever a API, testar no browser |
| Skill `frontend-design` do Claude Code | — | Propor a identidade visual da app (09/12) |

---

## Registo de interações

### 1 · Estrutura da landing page — 10/11/2026

**Pedido:** Pedi à IA que atuasse como tutor e gerasse a estrutura base em HTML5 semântico do `landing-page/index.html` (Hero, secção de vídeo com `<track>` e rodapé com formulário de contacto), mais instruções iniciais para um CSS mobile-first com Flexbox e Grid, sem frameworks.

**O que a IA gerou:**
- `landing-page/index.html`: `header`/`nav`/`main`/`section`/`article`/`figure`/`footer`, skip link, `aria-labelledby` nas secções e campos do formulário com `aria-describedby` e `aria-live` para os erros.
- `landing-page/css/style.css`: variáveis CSS, reset, layout mobile e um breakpoint a 48em (cabeçalho em Flexbox, cartões em Grid).
- `landing-page/assets/media/promo.pt.vtt`: legendas de exemplo.
- `landing-page/js/main.js`: vazio, reservado para a validação (R3).

**Aceite:** A estrutura toda.
**Alterado / por fazer por mim:** Ainda falta o vídeo real (`promo.mp4`) e o `poster.jpg`, ajustar os tempos do `.vtt` e acabar o CSS da Hero, dos botões e do formulário.
**Como verifiquei:** _[preencher: ex. abri a página no browser e testei no modo telemóvel do DevTools]_

---

### 2 · Plano para o checkpoint P2 — 10/11/2026

**Pedido:** Perguntei à IA o que faltava para entregar o protótipo do P2 (React ligado à API com uma listagem).

**Resposta da IA:** Analisou o projeto React e a API e criou uma lista de tarefas com um calendário. **Descobriu que a minha API não tinha as rotas `GET /api/assemblies` nem `GET /api/assemblies/{id}`**, embora a proposta (P1) as referisse.

**Aceite:** O plano e o calendário.
**Como verifiquei:** Confirmei no `routes/api.php` que as rotas não existiam.

---

### 3 · Rotas de listagem e detalhe na API Laravel — 10/11/2026

**Pedido:** Pedi à IA que criasse as rotas GET em falta.

**O que a IA gerou (no projeto `condominio-api`):**
- Métodos `index()` e `show()` no `AssemblyController`, com `withCount('votes')`.
- Campo `votes_count` no `AssemblyResource`.
- Rotas `GET /assemblies` e `GET /assemblies/{assembly}` dentro do grupo `auth:sanctum`.
- Teste automático `tests/Feature/AssemblyListTest.php` com 5 casos (sem token → 401, lista com dados, lista vazia, detalhe, id inexistente → 404).

**Erro da IA, corrigido:** Na primeira versão, o teste criava assembleias com `status = 'scheduled'`, mas a migration só aceita `open` ou `closed`. O teste falhou e a IA corrigiu-o.

**Como verifiquei:** `php artisan route:list` e `php artisan test`: os 5 testes passam.

---

### 4 · Correção do erro 500 no voto duplicado — 10/11/2026

**Pedido:** Ao correr os testes da API, a IA reparou que o teste "não pode votar duas vezes" falhava (devolvia 500 em vez de 400). Pedi-lhe que investigasse.

**Causa encontrada:** O `AssemblyService` usava `abort(400)`, que lança uma `HttpException`. O controller só apanhava `\LogicException`, por isso a exceção caía no `catch (\Exception)` genérico, que devolve 500. A IA encontrou também uma falha de segurança: a `AssemblyPolicy::vote()` existia mas nunca era chamada, e qualquer utilizador podia votar com o apartamento de outro.

**O que a IA alterou:**
- O `AssemblyService` passou a lançar `\LogicException` e passou a apanhar `UniqueConstraintViolationException` (dois votos ao mesmo tempo).
- O `AssemblyController::vote()` passou a chamar `$this->authorize('vote', ...)` fora do `try`, para o 403 não virar 500.

**Como verifiquei:** `php artisan test`: os testes de voto passam (201, 403, 400). Ficam a falhar 2 testes antigos sem relação com isto (quórum e permissões de apartamentos).

---

### 5 · Protótipo React (P2) — 10/11/2026

**Pedido:** Pedi à IA que criasse a base da SPA: rotas, login e listagem ligada à API.

**O que a IA gerou (em `app-condominio/src/`):**
- Instalação do `react-router-dom` e remoção do template do Vite.
- `api.js`: função `apiFetch` que junta o `Authorization: Bearer`, guarda o token no `localStorage` e transforma os erros HTTP em exceções com mensagem.
- Componentes reutilizáveis: `Navbar`, `StatusMessage`, `AssemblyCard`, `StatusBadge`, `ProtectedRoute`.
- Páginas: `Login` (formulário), `AssembliesList` (listagem), `AssemblyDetail` (detalhe), `NotFound`.
- Estados de loading, vazio e erro com `role="status"` / `role="alert"`.
- `index.css` próprio, mobile-first.

**Alterado:** O lint (oxlint) avisou que havia `setState` síncrono dentro de um `useEffect` no `AssemblyDetail`. A IA removeu essas chamadas.
**Diferença em relação à proposta:** Na proposta o componente de mensagens chamava-se `AlertMessage`; no código chama-se `StatusMessage`.

**Como verifiquei:**
- Sem sessão → redireciona para `/login`.
- Palavra-passe errada → "Credenciais incorretas".
- Login com o admin do seeder → listagem com as 7 assembleias da base de dados.
- Tab + Enter → abre o detalhe (navegação por teclado).
- `/assembleias/999` → "Esta assembleia não existe."
- `npm run lint` e `npm run build` sem erros.


### 6 · Git — 10/11/2026

**Pedido:** No início do projeto, pedi à IA ajuda com o Git: os primeiros commits, os pushes e a junção dos ramos `feat/landing-page` e `feat/react-base` ao `main`.

**O que decidi depois:** Desde 25/11/2026 sou eu que faço todos os commits e pushes. Nessa data pedi também à IA que retirasse a linha `Co-Authored-By: Claude` das mensagens anteriores. O uso de IA nesses commits fica declarado aqui.

---

### 7 · Rever o protótipo com os apontamentos das aulas — 09/12/2026

**Contexto:** Achei o projeto demasiado simples

**Pedido:** Pedi à IA que comparasse o projeto com o que é ensinado nas aulas.

**Resposta da IA:** Um plano em 5 fases: (0) corrigir a API, (1) refazer o React com os padrões das aulas, (2) publicar para o P3, (3) funcionalidades de escrita, (4) landing page, (5) Lighthouse, README e treino da defesa. 

**Aceite:** O plano, pela ordem proposta.
**Como verifiquei:** Comparei o plano com os requisitos R1–R8 e com a grelha de avaliação do enunciado.

---

### 8 · Fase 0: corrigir a API Laravel — 09/12/2026

**Pedido:** Pedi à IA que preparasse a API para o que o React precisa.

**O que a IA fez (no repositório `condominio-api`, que passou a ser um repositório Git próprio no GitHub):**
- `GET /user` (quem é o dono do token) e `POST /logout` (apaga o token); o login passou a devolver também o utilizador.
- Rotas de gestão só para o administrador (middleware `role:admin`) e Policies para o proprietário só ver e pagar o que é seu.
- Validação das assembleias com `FormRequest` (erro 422), resultados com quórum de 50% + 1 e `POST /assemblies/{id}/close`, que recusa encerrar sem quórum (400).
- `DatabaseSeeder` com dados de demonstração: um prédio de 8 frações, 6 proprietários (um tem duas frações), quotas de outubro a dezembro com dívidas e pagamentos parciais, 4 assembleias e 3 ocorrências.
- CORS lido do `.env` (`CORS_ALLOWED_ORIGINS`) e mensagens de validação em português (`lang/pt_PT/validation.php`).
- 16 testes novos em `tests/Feature/SessionAndPermissionsTest.php`.

**Erros encontrados e corrigidos durante o trabalho:**
- Uma assembleia acabada de criar vinha com `status: null`. O valor por omissão da base de dados não era lido de volta para o modelo. Foi um teste automático que o apanhou; o serviço passou a pôr `'open'` explicitamente.
- O `AssemblyResultResource` usava `$this->campo` num array (só funciona com modelos). Passou a `$this['campo']`.
- Os ficheiros de cache `bootstrap/cache/packages.php` e `services.php` foram para o primeiro commit. Criei um `.gitignore` nessa pasta e retirei-os com `git rm --cached`.
- As mensagens de erro 422 vinham em inglês ("The password field is required."). Foi o teste no browser que o mostrou.

**Como verifiquei:** `php artisan test` (30 testes a passar) e pedidos com `curl`: login, `/user`, 403 de um proprietário a criar uma assembleia, CORS aceite para `localhost:5173` e recusado para outra origem, logout seguido de 401.

---

### 9 · Fase 1: refazer o React com os padrões das aulas — 09/12/2026

**Pedido:** Pedi à IA que refizesse a app React a seguir os nomes e os padrões dos apontamentos (S08–S13), em vez de soluções genéricas.

**O que a IA gerou:**
- `api.js` como na aula: `pedido(caminho, { metodo, corpo, sinal })`, a classe `ErroAPI` (com `status` e `dados`) e o tratamento do 204 e do 401.
- Sessão com Context: `SessaoContext`, `SessaoProvider` e o hook `useSessao`. Ao recarregar a página, a sessão é confirmada com `GET /user`.
- Hooks próprios: `useDados` (pedido com `AbortController` e os 4 estados) e `useTitulo` (muda o `document.title` e põe o foco no `h1`, S13).
- Router com `createBrowserRouter`, `Layout` com `<Outlet />` e `RotaProtegida` que lembra a página pedida (`state.de`).
- Nomes em português, como nas aulas: `componentes/`, `paginas/`, `Entrar`, `Assembleias`, `DetalheAssembleia`, `MensagemEstado`…

| Sugestão | Decisão | Porquê |
|---|---|---|
| Trocar `react-router-dom` por `react-router` 8 | Aceitei | É o pacote usado na sessão 13 |
| Endereço da API no `.env` (`VITE_API_URL`) | Aceitei | Permite usar outro endereço na versão publicada sem mudar o código |
| Formulários com `noValidate` e erros 422 junto a cada campo | Aceitei | A validação fica na API e o utilizador vê a mensagem ao lado do campo certo |

**Problema encontrado:** o `npm audit` mostrou uma vulnerabilidade crítica no pacote `shell-quote` (usado pelo `concurrently`). Corrigida com `npm audit fix`.

**Como verifiquei (no browser, com a IA):** sem sessão → `/entrar`; login vazio → erros por campo com `aria-invalid`; palavra-passe errada → "Credenciais incorretas"; lista e detalhe; `/assembleias/999` → "Esta assembleia não existe."; recarregar mantém a sessão; token inválido → "A sua sessão expirou" e volta à página pedida depois do login; "Sair" apaga o token no browser e na base de dados. `npm run lint` e `npm run build` sem erros.
**Testado por mim:** corri a app com `npm run dev:all` e experimentei com as contas do seeder.

---

### 10 · Fase 2: publicar a app (checkpoint P3) — 09/12/2026

**Pedido:** Pedi à IA que preparasse a publicação do React e da API.

**O que a IA fez:**
- Procurou alojamento grátis para Laravel e escolheu o Render (serviço Docker). Escreveu o `Dockerfile` e o `docker/iniciar.sh`, que cria a base de dados SQLite com os dados de demonstração em cada arranque.
- Trocou a página inicial da API (usava `@vite` e dava erro 500 no servidor) por uma resposta JSON `{"estado":"online"}`.
- Criou o `vercel.json` para a Vercel devolver o `index.html` em todas as rotas da SPA.
- Guiou-me na criação das contas e nas variáveis de ambiente (`VITE_API_URL` na Vercel, `CORS_ALLOWED_ORIGINS` no Render). As contas e os formulários foram preenchidos por mim.

**Problemas encontrados:**
- A IA não conseguiu testar a imagem Docker (não tenho Docker no PC); simulou os passos do arranque em modo de produção numa base de dados temporária.
- O log do Render mostrou um aviso: o servidor só atendia um pedido de cada vez. A IA acrescentou `--no-reload` ao `php artisan serve`.
- No primeiro preenchimento da Vercel, deixei o valor de exemplo `https://condominio-api-xxxx.onrender.com/api`. A IA viu na captura de ecrã e eu corrigi antes de publicar.

**Resultado:** React em https://condominio-frontend-indol.vercel.app e API em https://condominio-api-fsb4.onrender.com.
**Como verifiquei:** a IA testou a API publicada com `curl` (login, lista, 422 em português, CORS) e o site publicado no browser (login vazio com as mensagens da API, `/assembleias/3` aberto diretamente, página 404).
**Limitação:** o Render grátis adormece ao fim de 15 minutos sem pedidos; o primeiro pedido seguinte demora cerca de 1 minuto.

---

### 11 · Identidade visual — 09/12/2026

**Pedido:** Disse à IA que a interface tinha de melhorar, por ser uma UC de front-end, e pedi uma proposta dela que seguisse as dicas dos apontamentos de CSS (S03–S05).

**O que a IA propôs e gerou:**
- Identidade inspirada na entrada de um prédio português: azul azulejo, fundo caiado, latão para as assembleias abertas.
- Componente `Fachada.jsx` (SVG): cada janela é uma fração; aparece no cabeçalho e no login.
- Letra Atkinson Hyperlegible (desenhada para pessoas com baixa visão), guardada no projeto com `@fontsource`.
- CSS reescrito: Grid para a estrutura e Flexbox dentro dos componentes (S04), `clamp()` no `h1`, `min(18rem, 100%)` e uma container query no cartão (S05), modo escuro com `prefers-color-scheme` só a mudar variáveis, contrastes calculados (mínimo 5,5:1), breakpoints em `em` com a justificação em comentário.

| Sugestão | Decisão | Porquê |
|---|---|---|
| Carregar a letra do Google Fonts | Rejeitada pela IA, concordei | Com `@fontsource` não há pedidos a servidores externos |
| Tirar o contorno do `h1` que o `useTitulo` foca | Aceitei, só com rato | `[tabindex='-1']:focus:not(:focus-visible)`: com teclado o contorno continua (S03: nunca `outline: none` sem alternativa) |

**Erro encontrado ao testar:** no modo escuro, as janelas acesas da fachada apagavam-se. A regra `.fachada__janela` do modo escuro tinha a mesma especificidade que `.fachada__janela--acesa` e, por vir depois, vencia (cascata, S03). Corrigido repetindo a regra das janelas acesas dentro do modo escuro.
**Como verifiquei:** no browser, a 375px, 768px e 1280px, em modo claro e escuro, e com `document.documentElement.scrollWidth` para confirmar que não havia scroll horizontal.
**Por fazer:** correr o Lighthouse (Acessibilidade ≥ 90, R6). 

---

### 12 · Votar e mostrar os resultados com quórum — 09/12/2026

**Pedido:** Pedi à IA que fizesse a votação nas assembleias.

**O que a IA gerou:**
- API: os resultados passaram a incluir a lista de frações e se cada uma já votou (`fractions`), **sem o sentido do voto**. Teste novo que confirma que o voto não aparece.
- `FormularioVoto.jsx`: formulário controlado com `fieldset`/`legend` e botões de opção (S02); lista para escolher a fração só quando há mais do que uma; erros 422 por campo e 400/403 numa mensagem geral.
- `ResultadosVotacao.jsx`: fachada com as janelas das frações que votaram acesas, quórum ("Faltam 2.") e contagem por sentido de voto.
- O administrador pode registar o voto de qualquer fração (como numa procuração); a Policy da API já o permitia.

**Erros encontrados ao testar no browser, e corrigidos:**
1. **O foco desaparecia depois de votar:** um botão com `disabled` perde o foco e quem usa teclado voltava ao início da página. Passou a `aria-disabled`, com `if (aEnviar) return;` para evitar votos repetidos.
2. **A página "piscava" depois de votar:** o `useDados` apagava os dados ao recarregar, o título mudava e o `useTitulo` mandava o foco para o `h1`. Agora, ao recarregar o mesmo endereço, os dados antigos ficam visíveis até chegarem os novos.
3. **Quando o formulário desaparece** (já não há frações para votar), o foco ia para o `<body>`. Agora vai para a mensagem de sucesso (`role="status"`), com um `useEffect` que só sincroniza o foco do DOM.
4. As frações apareciam por ordem alfabética ("2.º Dto" antes de "2.º Esq"); passaram a seguir a ordem do prédio.

**Como verifiquei:** no browser, com o Pedro Costa (duas frações): votar vazio → "O campo fração é obrigatório." e "O campo voto é obrigatório."; votar com cada fração → as janelas acendem (3 → 4 → 5) e o quórum passa a "atingido". Com o administrador, votei só com o teclado e confirmei onde ficava o foco. `php artisan test`: 30 testes a passar.

---

### 13 · Convocar e encerrar assembleias — 09/12/2026

**Pedido:** Pedi à IA a página para o administrador convocar assembleias e o botão para as encerrar.

**O que a IA gerou:**
- `NovaAssembleia.jsx` (rota `/assembleias/nova`, só para o administrador): título, data e hora (`datetime-local` com `min` para não deixar escolher datas passadas) e ordem de trabalhos. Depois de convocar, abre a assembleia criada com um aviso enviado no `state` da navegação.
- `RotaProtegida` com a prop `soAdmin`: um proprietário vê "Sem permissão" (e a API responde 403 se ele tentar o pedido à mão).
- `EncerrarAssembleia.jsx`: botão que só aparece com quórum e uma janela de confirmação `<dialog>` com `showModal()` (o foco fica dentro da janela e a tecla Esc fecha-a).
- API: nomes dos campos e mensagem da data próprios no `StoreAssemblyRequest`, e um teste que confirma que o formato do `datetime-local` (`2027-02-10T19:00`) é aceite.

**Erros encontrados ao testar, e corrigidos:**
1. A mensagem da data dizia "tem de ser uma data igual ou posterior a **today**". Passou a "A data da assembleia não pode ser no passado." O erro da ordem de trabalhos dizia "descrição"; passou a usar o mesmo nome do formulário.
2. **A janela de confirmação abria com o foco em "Encerrar"**: um Enter distraído encerrava a assembleia. O `autoFocus` do React não funciona com `showModal()` (só atua quando o elemento é criado). O foco passou a ir para "Cancelar" por código.
3. **Especificidade:** no link "Nova assembleia", `a:hover` (0,1,1) vencia `.botao--principal` (0,1,0) e o texto ficava azul-escuro sobre fundo azul. Corrigido em `.botao--principal:hover` (0,2,0).

**Como verifiquei:** no browser: proprietário em `/assembleias/nova` → "Sem permissão" e `POST /assemblies` com o token dele → 403; formulário vazio → três erros em português; data passada → a mensagem nova; dados válidos → abre a assembleia 5 com o aviso; encerrar sem quórum → sem botão; com quórum → janela com o foco em "Cancelar", Esc fecha, encerrar só com o teclado → etiqueta "Encerrada". `php artisan test`: 31 testes a passar.

---

### 14 · Decisão: sem registo público de utilizadores — 09/12/2026

**Pergunta minha:** "No futuro vai haver registo?"

**Resposta da IA:** Propôs **não** haver registo público ("Criar conta"). Num condomínio, qualquer pessoa podia criar conta e votar nas assembleias ou ver as quotas dos vizinhos, e só a administração sabe quem é dono de cada fração. Em vez disso, o administrador regista os proprietários (`POST /owners`, que a API já tem só para o admin).

**Decisão:** Concordei. A página "Novo proprietário" (só admin) fica para a Fase 3.

---

### 15 · Frações, saldo e pagamento de quotas — 09/12/2026

**Pedido:** Pedi à IA as páginas das frações e das quotas: o proprietário vê as suas frações, o saldo e o histórico e paga quotas; o administrador vê todas as frações e quem deve.

**O que a IA gerou:**
- Antes de desenhar as páginas, confirmou as rotas que a API já tinha: `GET /apartments` (o admin recebe todas, o proprietário só as suas), `GET /apartments/{id}` (histórico e totais calculados pela API) e `POST /fees/{fee}/pay`. Não foi preciso criar rotas novas.
- `Fracoes.jsx` (rota `/fracoes`): lista com a placa da porta, o estado das quotas e uma frase de resumo. O administrador vê o nome do proprietário e tem um filtro (caixa de seleção controlada) para ver só as frações com dívida.
- `DetalheFracao.jsx` (rota `/fracoes/:id`): painel do saldo numa lista de descrição (`<dl>`) e o histórico numa `<table>` com `th scope="row"` para o mês. Em ecrãs estreitos a tabela desliza dentro de uma região com `tabIndex={0}`, para se poder deslizar com o teclado.
- `PagarQuota.jsx`: janela `<dialog>` com o valor em falta já preenchido. Dá para pagar só uma parte. Os erros 422 aparecem no campo e os 400/403 numa mensagem geral.
- API: o `PayFeeRequest` passou a ter nomes e mensagens em português e a recusar valores acima do que falta ("Só faltam 25,00 € para pagar esta quota."). Antes, a API aceitava e cortava o valor sem avisar. Fiz 6 testes novos em `FeePaymentTest.php`.

**Erros encontrados, e corrigidos:**
1. **Fuga de informação (encontrada pela própria IA ao rever o código):** a primeira versão validava o valor antes de verificar a permissão. Um vizinho que tentasse pagar a quota de outro recebia um 422 a dizer "Só faltam X €", ficando a saber quanto o outro devia. A verificação passou para o `authorize()` do `FormRequest`, que corre **antes** das regras, e agora devolve 403. Há um teste que o confirma.
2. **Ordem das frações:** "1.º Dto" aparecia antes de "1.º Esq", porque a API ordenava o `door_number` como texto. É o mesmo erro da interação 12, que da outra vez só foi corrigido no React. Desta vez corrigiu-se na API (ordenar por piso e pelo `id`), que é onde nasce o problema.

**Como verifiquei:** no browser, com a API local. O João Silva vê só a sua fração, com tudo pago; em `/fracoes/2` aparece "Esta fração não é sua" (403). O administrador vê 8 frações e o filtro deixa 7. Na fração 4.º Esq tentei pagar 30 € em novembro (faltavam 25 €): apareceu a mensagem no campo. Paguei 25 €: a janela fechou, o saldo baixou e o foco foi para o aviso. A tecla Esc fecha a janela e devolve o foco ao botão "Pagar". Um pagamento parcial de 10 € deu "Faltam 35,00 €". No telemóvel (375 px), a página não desliza na horizontal. `php artisan test`: 37 testes a passar.

---

### 16 · Revisão do design com as regras da UC — 09/12/2026

**Pedido:** Pedi à IA uma revisão do design da app, sem esquecer as dicas das sessões da UC.

**O que a IA fez:** Leu os apontamentos das sessões 3, 4 e 5 e viu todas as páginas no browser, em modo claro, modo escuro e telemóvel (375 px). Calculou o contraste de todos os pares de cores do tema e todos passam o AA (o mais baixo é 5,5:1). Propôs 4 melhorias, e eu aceitei-as:
1. **Cabeçalho no telemóvel:** passou de Flexbox com `flex-wrap` (três linhas, 153 px) para Grid com `grid-template-areas` (S04): a marca e a sessão em cima e o menu em baixo. Ficou com 109 px para o proprietário e 120 px para o administrador. A partir de 52em fica tudo numa linha, com a justificação do breakpoint num comentário (S05).
2. **`#root` → `.app`:** era o único seletor de id, e o próprio CSS diz "só classes" (S03). O `Layout.jsx` passou a ter um `<div className="app">`.
3. **Cores da fachada em variáveis:** no modo escuro, a fachada usava três hex soltos e tinha a regra das janelas acesas repetida por causa da cascata. Agora o modo escuro só muda as variáveis `--cor-fachada-…` e a regra repetida deixou de ser precisa.
4. **Transições curtas no hover** (`--transicao: 150ms ease-out`) em botões, links, cartões, opções e campos. São desligadas pelo bloco `prefers-reduced-motion`.

**Como verifiquei:** no browser: altura do cabeçalho medida antes e depois; no telemóvel, a página não desliza na horizontal; no modo escuro, as janelas acesas continuam acesas; a 840 px, o cabeçalho fica numa linha. O browser de teste tinha "reduzir movimento" ligado e a transição aparecia como `0s`, o que mostra que o bloco `prefers-reduced-motion` funciona. Lint e build sem erros. **Lighthouse (corrido por mim no Chrome, depois desta interação):** Acessibilidade 100.

---

### 17 · Página inicial com painel — 10/12/2026

**Pedido:** Achei a app demasiado simples e pedi à IA para melhorar o "dashboard", sem quebrar as regras de design das aulas.

**O que a IA fez:** Explicou que a app não tinha painel: o endereço `/` saltava logo para a lista de assembleias. Criou a página **Início** (`Painel.jsx`) com dois pedidos que a app já usava (`GET /assemblies` e `GET /apartments`), sem rotas novas na API:
- **Indicadores** (`Indicador.jsx`, componente reutilizável): o proprietário vê quanto deve e as assembleias abertas; o administrador vê as quotas por cobrar, as frações em dia (com uma barra) e as assembleias abertas. Arrumam-se com `repeat(auto-fit, minmax(13rem, 1fr))` (S04).
- **Próxima assembleia** (`ProximaAssembleia.jsx`): a folha de data, "daqui a 8 dias", a fachada com as janelas acesas, o quórum e o que o utilizador tem de fazer ("Ainda falta votar com 2.º Esq e 2.º Dto." + botão "Votar agora").
- **Quotas por cobrar** (`ListaDevedores.jsx`, só admin): as frações da maior dívida para a menor, numa `<ol>`, com uma barra proporcional. O proprietário vê as suas frações com o `CartaoFracao`, que já existia.
- O cálculo das janelas acesas passou para `utils/desenhoDoPredio.js`, para servir também no painel. O menu tem agora "Início" (`NavLink` com `end`), e depois do login a app abre o painel.
- As cores só aparecem como reforço: o texto diz sempre se está bem ou não, e as barras têm `aria-hidden` porque o número já está escrito ao lado.

**Erros encontrados ao testar, e corrigidos:**
1. **Área de grelha implícita (S04):** reaproveitei a folha de data do cartão (`.cartao__data`), que traz `grid-area: data`. Na grelha nova não havia nenhuma área com esse nome, por isso o browser criou uma implícita e o título da assembleia ficou espremido numa coluna estreita. Resolveu-se dando nomes às áreas com `grid-template-areas: 'data texto'`.
2. O link "Ver todas as frações" tinha 22 px de altura; passou a ter 34 px, para ser mais fácil de tocar.

**Como verifiquei:** no browser, com o Pedro Costa (duas frações em dívida: 90,00 €, e as duas por votar) e com o administrador (485,00 € por cobrar, 1 de 8 frações em dia, lista ordenada); modo claro e escuro; telemóvel a 375 px sem deslizamento horizontal; teclado: o foco começa no "Olá, …" e o Tab segue a ordem visual. Lint e build sem erros.

---

### 18 · Estrutura visual inspirada numa app de gestão de condomínios — 10/12/2026

**Pedido:** Dei à IA o site de uma aplicação de gestão de condomínios que existe, como referência estética: não queria que ficasse igual, mas com aquele ar profissional, e sem quebrar as regras das aulas.

**O que a IA fez:** Viu a página e as imagens da aplicação no browser e concluiu que o "ar profissional" vinha sobretudo da **estrutura**, e não da cor. Propôs três caminhos. Escolhi o A: a estrutura da referência com a nossa identidade (azulejo e latão), sem copiar a marca, o logótipo nem os textos. O desenho e o plano estão em `docs/superpowers/`.
- **Menu lateral a partir de 64em** (S05): numa grelha com duas colunas (`15rem minmax(0, 1fr)`) e `grid-template-areas` (S04), com o menu a ocupar a lateral toda (`position: sticky`). O item atual tem três sinais (fundo, traço à esquerda e cor), não só a cor. A sessão vai para o fundo com `margin-top: auto`. Só existe com sessão iniciada (`.app--com-menu`); a página Entrar continua com o cabeçalho em cima.
- **Ícones próprios** (`Icone.jsx`): SVG de linha desenhados de raiz, sem bibliotecas, decorativos (`aria-hidden`) e com a cor do texto (`currentColor`). Estão no menu lateral e nos títulos dos painéis.
- **Cores semânticas:** `--cor-sucesso` (verde) para "Paga" e "Quotas em dia", e vermelho para "Por pagar". O latão fica para "pede atenção" (pago em parte, em dívida). O texto diz sempre o estado.
- **Sombra suave** (`--sombra`) nos painéis, nas listas e nos indicadores, e rótulos dos indicadores em maiúsculas.

**Erros encontrados ao testar, e corrigidos:**
1. **Deslizamento horizontal no telemóvel (causado por esta mudança):** o ícone novo no botão "Sair" alargou a zona da sessão e a página passou a ter 401 px num ecrã de 375 px. Agora os ícones do cabeçalho de cima ficam escondidos e só aparecem na lateral.
2. **Deslizamento na página da fração (já vinha da interação 15):** o texto escondido (`.sr-only`, que tem `position: absolute`) no cabeçalho da tabela de quotas "escapava" do contentor que desliza, e a página ficava com 605 px no telemóvel. Resolveu-se com `position: relative` no `.tabela`, para o texto ficar preso lá dentro. Na interação 15 só tinha medido a lista de frações, por isso não o apanhei.

**Como verifiquei:** no browser, com o administrador. A 1280 px aparece a lateral; em `/assembleias/1` o item "Assembleias" continua marcado. A 900 px o cabeçalho fica numa linha (65 px). Medi as 7 páginas a 375 px e nenhuma desliza na horizontal. Contraste medido no browser, nos dois modos: item atual 10,4:1 e 8,9:1; "Paga" 5,7:1 e 8,1:1; "Por pagar" 5,6:1 e 7,7:1. Prettier, lint e build sem erros.

---

### 19 · Landing page completa — 12/12/2026

**Pedido:** Disse à IA que a página inicial da referência (interação 18) me chamava a atenção, e depois pedi para avançar para o passo seguinte, a landing page.

**O que a IA fez:** Leu os apontamentos das sessões 2, 5 e 6 e completou a pasta `landing-page/`, que só tinha a estrutura HTML da interação 1. Continua sem frameworks.
- **HTML e CSS (R1):** mobile-first, com breakpoints a 40em, 52em e 68em justificados em comentário, `clamp()` nos títulos, Grid com áreas no cabeçalho, modo escuro só com variáveis e as cores e nomes da app React. A letra está guardada no projeto.
- **Prédio interativo (R3):** no topo da página, cada janela é um `<button>` com `aria-pressed`. Ao clicar, o estore sobe, a luz acende e o `main.js` conta os votos e diz se há quórum (metade mais uma). Usa delegação de eventos com `closest()` (S06).
- **Formulário (R3):** validação com mensagens em português junto a cada campo, `aria-invalid` e foco no primeiro erro. O `noValidate` é posto pelo JavaScript, para a validação do browser continuar a funcionar sem ele. Só usa `textContent`. O formulário não envia nada, e a página di-lo.
- **Vídeo (R2):** 48 segundos, com capturas da app com os dados de exemplo (o Pedro vota, chega-se ao quórum e paga uma quota), em WebM e MP4, com legendas WebVTT, poster e transcrição num `<details>`. Foi montado pela IA com o Chrome. **A narração é voz sintética** (Microsoft Helia, do Windows), e não a minha.

**Erros encontrados, e corrigidos:**
1. **Sítio errado:** a IA tinha proposto fazer a landing dentro do React, na rota `/`. Ao reler o projeto, viu que tinha de ser a pasta `landing-page/`, sem frameworks, porque é ela que responde ao R1 e ao R3.
2. **Promessa falsa no texto:** o título dizia que o que o prédio paga ficava "à vista de todos". Na app, cada proprietário só vê as suas quotas (interação 15). O título e a última frase do vídeo foram corrigidos.
3. **Vídeo sem índice:** os ficheiros gravados pelo Chrome não deixavam avançar para o meio. Foram convertidos e o salto para os 30 segundos foi testado nos dois formatos.

**Como verifiquei:** testes automáticos no Chrome a 320, 375, 640, 768, 832, 1024, 1088, 1280 e 1440 px: nenhuma largura desliza na horizontal. O contraste mais baixo é 5,5:1, nos modos claro e escuro. Com o teclado, o Tab segue a ordem visual e o Espaço acende as janelas. No formulário testei campos vazios, email errado, só espaços e `<b>Ana</b>` no nome (aparece como texto). Depois de publicada em https://condominio-frontend-landing-page.vercel.app, os mesmos testes foram repetidos no endereço público. **Corridos por mim nesse endereço:** validador do W3C com zero erros e Lighthouse com 100 em Acessibilidade.

---

### 20 · Novo proprietário (administrador) — 12/12/2026

**Pedido:** Perguntei à IA se valia a pena fazer o registo de proprietários. Ela respondeu que não era preciso para cumprir o enunciado, mas decidi fazê-lo. Pedi-lhe também ideias para o que ainda falte no projeto.

**O que a IA fez:**
- **Página `NovoProprietario.jsx`** (rota `fracoes/novo-proprietario`, só para o administrador), com o mesmo padrão da "Nova assembleia": formulário controlado, erros 422 junto a cada campo e, no fim, abre a fração com um aviso. A lista só mostra as frações sem dono, calculadas com `filter` a partir de `GET /apartments`. Se não houver nenhuma, a página diz isso em vez de mostrar o formulário.
- **Palavra-passe inicial** definida pelo administrador, com uma caixa para a mostrar. Na base de dados fica guardada com hash.
- **Ícone do separador:** o da app ainda era o do Vite; passou a ser o prédio da landing page.

**Erros encontrados, e corrigidos:**
1. **A API trocava o dono de uma fração sem avisar:** se se registasse alguém numa fração ocupada, o `POST /owners` substituía o proprietário. A IA escreveu primeiro um teste que falhou e provou o problema, e só depois corrigiu a regra no `StoreOwnerRequest` (a fração tem de ter `user_id` vazio; senão, 422). A verificação fica na API porque a lista do React é só conforto, não é segurança.
2. **O cabeçalho não cabia em 320 px:** a página deslizava para o lado em todas as páginas do administrador, um problema anterior a esta interação. Agora o botão "Sair" e o menu passam para a linha de baixo quando não cabem (`flex-wrap`).

**Como verifiquei:** testes automáticos da API (41 a passar, 4 deles novos), lint e build sem erros. No Chrome, com uma cópia da base de dados: formulário vazio, email repetido, palavra-passe curta e registo com sucesso. Depois, a nova proprietária entrou com a sua conta, viu só a sua fração e não conseguiu abrir a página do administrador. Nenhuma página desliza para o lado entre 320 e 1280 px, nos dois papéis.

---

### 21 · Lançar quotas e ocorrências (API e React) — 12/12/2026

**Pedido:** Aceitei a sugestão de lançar as quotas do mês. Disse também que o projeto me parecia um bocado simples, e que a IA podia acrescentar e mudar coisas na API para ficar mais completo.

**O que a IA fez:** Viu que a API sabia criar ocorrências, mas não as listava nem deixava mudar o estado, e que na app nem apareciam. Completou esse ciclo nos dois lados.
- **Lançar quotas (administrador):** página `LancarQuotas.jsx`, com `POST /fees`. Propõe o mês seguinte e mostra a conta antes de enviar (8 frações × 47,50 € = 380,00 €), porque as quotas não se podem apagar na app. Repetir um mês não duplica nada, e a página diz isso.
- **Ocorrências na API:** `GET /incidents` (o administrador vê todas; o proprietário, só as das suas frações) e `PATCH /incidents/{id}` para mudar o estado, só para o administrador.
- **Ocorrências na app:** lista separada em "Por resolver" e "Resolvidas", formulário "Nova ocorrência" e, para o administrador, um botão com o passo seguinte: aberta, em resolução, resolvida, e reabrir. Há também um indicador na página inicial.
- **Menu:** passou a ter quatro entradas. "As minhas frações" ficou "Frações", para o menu caber numa linha no telemóvel.

**Erros encontrados, e corrigidos:**
1. **Estado vazio na resposta:** ao criar uma ocorrência, a API respondia com `status: null`, porque o valor por omissão da base de dados não aparece no modelo acabado de criar. Um teste novo apanhou-o.
2. **Ano sem limite:** a API aceitava lançar quotas para o ano 2206. Agora só aceita até ao ano seguinte.
3. **Menu em duas linhas:** com a quarta entrada, o menu partia-se a 375 e a 832 px. O espaço entre entradas e a posição da etiqueta "Administração" foram ajustados.

**Como verifiquei:** os testes da API foram escritos antes do código e vistos a falhar; agora passam os 50 (9 novos). Lint e build sem erros. No Chrome, com uma cópia da base de dados e os dois papéis: valores vazios e errados, mês repetido, lançamento com sucesso, os três estados de uma ocorrência, o registo feito pelo proprietário e `<b>` no título (aparece como texto). O proprietário não vê os botões do administrador nem abre a página de lançar quotas. As páginas novas não deslizam para o lado a 320, 375 e 832 px.

---

### 22 · README — 13/12/2026

**Pedido:** Pedi à IA que escrevesse o `README.md` da raiz, que estava vazio (R8).

**O que a IA fez:** Leu as rotas, o `package.json`, os pedidos feitos à API e o seeder, e escreveu o ficheiro com os endereços, as contas de teste, a instalação, a organização do código, a ligação à API e a tabela de requisitos. Trocou também o `app-condominio/README.md`, que ainda era o modelo do Vite, por uma ligação para o da raiz.

**Erros encontrados, e corrigidos:**
1. **Versão do Node errada:** a primeira versão pedia o Node 20.19 (o mínimo do Vite), mas o React Router 8 exige o 22.22.
2. **Permissão incompleta:** dizia que só o dono da fração podia votar. Na `AssemblyPolicy`, o administrador também pode.

**Como verifiquei:** a IA clonou os dois repositórios para uma pasta temporária e seguiu os passos: base de dados criada, aplicação a abrir com as três contas e legendas do vídeo a aparecer. Os 50 testes da API passaram, e o lint e o build não deram erros. A única parte não testada de raiz foi o `composer install`: as dependências do PHP foram copiadas do projeto, para não as descarregar outra vez.

---

## Reflexão



### O que aprendi nesta fase

- **O front-end depende da qualidade da API.** Achava que a minha API estava completa, mas quando comecei a ligar o React descobri que faltavam as rotas de listagem e detalhe, que o voto duplicado devolvia 500 em vez de 400 e que a policy de voto nunca era chamada. Os testes automáticos da API mostraram estes problemas antes de eles aparecerem no React.
- **Em Laravel, a forma de lançar o erro importa.** O `abort(400)` lança uma `HttpException`, que o `catch (\Exception)` genérico apanhava e transformava em 500. Lançar uma `\LogicException` e convertê-la no controller dá o código HTTP certo, e é esse código que o React usa para mostrar a mensagem ao utilizador.
- **Como funciona a autenticação por token num SPA:** o login devolve um token, o token fica guardado no `localStorage` e cada pedido seguinte envia-o no cabeçalho `Authorization: Bearer`. Centralizar isto num só ficheiro (`api.js`) evita repetir código em todas as páginas.
- **O `useEffect` tem regras:** o array de dependências (`[]` ou `[id]`) controla quando o efeito volta a correr, e a variável `ignore` evita atualizar o estado depois de sair da página. Também aprendi que não se deve chamar `setState` diretamente dentro do efeito, porque o lint avisou disso.
- **Reutilizar componentes poupa trabalho:** o `StatusMessage` serve para os estados de loading, vazio e erro em todas as páginas.


### O que faria diferente

- **Testar a API antes de começar o front-end.** Teria evitado descobrir as rotas em falta e os erros a meio do trabalho.
- **Pedir à IA partes mais pequenas** e escrever eu a primeira versão das alterações simples (um campo, uma validação, um estilo), porque é isso que vou ter de fazer ao vivo na defesa.
- **Preencher este registo logo a seguir a cada pedido**, e não no fim de vários pedidos.

### Erros e limitações da IA nesta fase

- **Teste com dados inválidos:** a IA escreveu um teste que criava assembleias com `status = 'scheduled'` sem confirmar a migration, que só aceita `open`/`closed`. O teste falhou e foi corrigido.
- **Aviso do lint no React:** a primeira versão do `AssemblyDetail` chamava `setState` diretamente dentro do `useEffect`, e o oxlint marcou isso como má prática. Foi corrigido.
- **Ficheiros que a IA não conseguiu ler:** não viu as imagens dos wireframes do PDF da proposta, só o texto, por isso o layout do React ainda não foi comparado com os wireframes.
- **Problemas que a IA encontrou (e eu não tinha visto):** as rotas GET em falta na API, o erro 500 no voto duplicado e a policy de voto que nunca era chamada. Isto mostra que preciso de testar melhor a API antes de começar a usá-la no front-end.

### Erros e limitações da IA em dezembro (fases 0 a 3)

- **Testes automáticos apanharam erros da IA:** a assembleia criada com `status: null` e o `AssemblyResultResource` a ler um array como se fosse um modelo.
- **O teste no browser apanhou o que os testes não apanham:** mensagens em inglês, a janela de confirmação com o foco no botão perigoso, o foco perdido depois de votar, a página a "piscar" ao recarregar e as janelas da fachada apagadas no modo escuro. Nenhum destes erros dava aviso no lint nem no build.
- **Conhecimento desatualizado ou incompleto:** a IA usou primeiro `autoFocus` na janela `<dialog>`, que não funciona com `showModal()`.
- **Cascata e especificidade (S03):** dois erros de CSS da IA foram de especificidade (`a:hover` contra `.botao--principal`, e duas regras com o mesmo peso em que vencia a última). É exatamente o que se treinou na sessão 3.
- **Coisas que a IA não conseguiu verificar sozinha:** a imagem Docker (não há Docker no meu PC) e o Lighthouse.


