# Registo de Uso de Inteligência Artificial

**Projeto:** CondoGest — Front-end para a API de Gestão de Condomínios
**Unidade curricular:** Programação Web (Front-End) · 2026/2027
**Aluno:** Renato Bento (A049088)
**Nível de IA do projeto:** 3 (é permitido usar IA para gerar ou corrigir código, que deve ser revisto, testado e compreendido)

## Ferramentas utilizadas

| Ferramenta | Modelo | Para quê |
|---|---|---|
| Claude Code (app Claude para desktop) | Claude Opus 5.5 | Gerar código, rever a API, testar no browser, fazer commits |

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

**Pedido:** Pedi à IA que fizesse os commits, os pushes e que juntasse os ramos ao `main`.

**O que a IA fez:** Criou os ramos `feat/landing-page` e `feat/react-base`, fez um commit em cada e juntou os dois ao `main` com `--no-ff` (commit `d584311`).

**Alteração em 25/11/2026:** Decidi ser eu a fazer os commits a partir desta data. A pedido meu, a IA reescreveu o histórico para retirar a linha `Co-Authored-By: Claude` das mensagens dos commits anteriores (o código não mudou, só as mensagens e, por isso, os hashes). O uso de IA nesses commits continua declarado neste registo.

---

## Reflexão

> _Nota: esta reflexão foi redigida com ajuda da IA a partir do que aconteceu nesta fase do projeto, e revista por mim._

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
- **Fazer eu os commits desde o início.** Só a 25/11 decidi passar a ser eu a fazer os commits.

### Erros e limitações da IA nesta fase

- **Teste com dados inválidos:** a IA escreveu um teste que criava assembleias com `status = 'scheduled'` sem confirmar a migration, que só aceita `open`/`closed`. O teste falhou e foi corrigido.
- **Aviso do lint no React:** a primeira versão do `AssemblyDetail` chamava `setState` diretamente dentro do `useEffect`, e o oxlint marcou isso como má prática. Foi corrigido.
- **Ficheiros que a IA não conseguiu ler:** não viu as imagens dos wireframes do PDF da proposta, só o texto, por isso o layout do React ainda não foi comparado com os wireframes.
- **Problemas que a IA encontrou (e eu não tinha visto):** as rotas GET em falta na API, o erro 500 no voto duplicado e a policy de voto que nunca era chamada. Isto mostra que preciso de testar melhor a API antes de começar a usá-la no front-end.
