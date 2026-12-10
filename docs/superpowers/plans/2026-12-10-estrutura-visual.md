# Estrutura visual (caminho A): plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dar à app React o "ar" de uma aplicação de gestão profissional: menu lateral com ícones, rótulos em maiúsculas, sombras, verde e vermelho semânticos. Mantém-se a identidade azulejo e latão.

**Architecture:** As mudanças são quase só no `index.css` (variáveis novas e uma grelha `.app` com duas colunas a partir de 64em), mais um componente `Icone.jsx` com caminhos SVG próprios, usado no menu e nos títulos dos painéis.

**Tech Stack:** React 19 + react-router 8, CSS próprio (sem frameworks), Vite, oxlint, Prettier (`--single-quote --print-width 100`).

**Spec:** `docs/superpowers/specs/2026-12-10-estrutura-visual-design.md`

## Global Constraints

- CSS próprio e mobile-first: as media queries só usam `min-width` e só acrescentam regras.
- Breakpoints em `em`, com um comentário a dizer o que muda (S05). O breakpoint novo é **64em**.
- Só classes; todas as cores em variáveis no `:root` e redefinidas no bloco do modo escuro.
- Contraste AA (≥ 4,5:1 no texto) nos dois modos. O texto diz sempre o estado; a cor só reforça.
- Ícones decorativos: `aria-hidden="true"` e `focusable="false"`, cor com `currentColor`. Sem bibliotecas novas.
- Foco visível e `prefers-reduced-motion`, que já existem e não podem ser removidos.
- Nomes em português; `export default function`; comentários a explicar o porquê.
- A IA não faz commits: no fim, o Renato recebe o comando.

## Review Focus

- **Cabeçalho entre 52em e 64em:** continua numa linha, como hoje, sem se partir.
- **Proprietário com nome comprido na lateral:** o nome quebra a linha e não alarga a coluna (`min-width: 0`).
- **Página Entrar (sem sessão):** a lateral não aparece e a grelha não deixa uma coluna vazia.
- **Item atual do menu:** em "/assembleias/3", o item "Assembleias" continua marcado, e "Início" (`end`) não.
- **Modo escuro:** o verde, a sombra e o item atual mantêm o contraste.

---

### Task 1: Variáveis novas e etiquetas semânticas

**Files:** Modify `app-condominio/src/index.css` (`:root`, bloco escuro, `.etiqueta*`, `.painel`, `.cartao`/`.lista-cartoes`, `.indicador*`), `app-condominio/src/componentes/CartaoFracao.jsx`, `app-condominio/src/componentes/TabelaQuotas.jsx`.

**Produces:** `--cor-sucesso`, `--cor-sucesso-fundo`, `--sombra`, e as classes `.etiqueta--paga` e `.etiqueta--em-falta`.

- [ ] Em `:root`, acrescentar `--cor-sucesso: #1f6b3f` e `--cor-sucesso-fundo: #e5f3ea` (5,7:1), e `--sombra: 0 1px 2px rgb(15 23 32 / 0.06), 0 4px 12px rgb(15 23 32 / 0.06)`. No modo escuro: `#86d4a3`, `#173022` (8,1:1) e uma sombra mais escura.
- [ ] Aplicar `box-shadow: var(--sombra)` a `.painel`, `.lista-cartoes` e `.indicador`.
- [ ] `.indicador__rotulo`: `text-transform: uppercase; letter-spacing: 0.06em; font-size: 0.8125rem`.
- [ ] `.etiqueta--paga` (verde) e `.etiqueta--em-falta` (vermelho, `--cor-erro` sobre `--cor-erro-fundo`). No `CartaoFracao`, "Quotas em dia" passa a `.etiqueta--paga`. Na `TabelaQuotas`, "Paga" passa a `--paga` e "Por pagar" a `--em-falta`; "Paga em parte" fica em latão.
- [ ] Verificar: `npm run lint` e `npm run build` sem erros.

### Task 2: Componente `Icone`

**Files:** Create `app-condominio/src/componentes/Icone.jsx`.

**Produces:** `export default function Icone({ nome, className = '' })`. Desenha um `<svg viewBox="0 0 24 24">` de linha (`stroke="currentColor"`, `stroke-width 2`, sem preenchimento), com `aria-hidden` e `focusable="false"`. Nomes: `inicio`, `assembleias`, `fracoes`, `quotas`, `votacao`, `saldo`, `ordem`, `sair`. Os caminhos ficam num objeto `CAMINHOS` e são desenhados de raiz: formas simples (casa, calendário, prédio, moeda, urna, carteira, lista, porta com seta).

- [ ] Classe base `.icone { width: 1.25em; height: 1.25em; flex: none; }`, em `em` para acompanhar o tamanho da letra.
- [ ] Verificar: lint e build.

### Task 3: Menu lateral a partir de 64em

**Files:** Modify `app-condominio/src/componentes/Cabecalho.jsx` e `app-condominio/src/index.css` (`.topo*`, `.app` e um `@media (min-width: 64em)` novo, entre o de 56em e o modo escuro).

**Consumes:** `Icone` (Task 2).

- [ ] Cada `NavLink` passa a ter `<Icone nome=… />` e o texto. O botão "Sair" tem o ícone `sair`. Abaixo de 64em mantém-se o cabeçalho atual, só com os ícones acrescentados.
- [ ] A 64em: `.app` passa a ter `grid-template-columns: 15rem minmax(0, 1fr)` e `grid-template-areas: 'lateral conteudo' 'lateral rodape'`. O `.topo` fica na área `lateral` (`position: sticky; top: 0; height: 100vh`, com borda à direita). O `.topo__interior` passa a uma coluna em `flex-direction: column` (marca, menu na vertical, sessão no fundo com `margin-top: auto`). Os links do menu ocupam a largura toda, com `min-height: 2.75rem`; o item atual (`[aria-current='page']`) tem fundo `--cor-azulejo-claro` e um traço de 3px à esquerda.
- [ ] Sem sessão (Entrar): o cabeçalho só tem a marca; a lateral mostra só a marca e não aparece uma coluna vazia.
- [ ] Verificar no browser: a 1280 px aparece a lateral; a 900 px o cabeçalho fica numa linha; a 375 px fica em duas linhas; não há deslizamento horizontal; o Tab segue a ordem marca → menu → Sair → conteúdo; em `/assembleias/3` o item "Assembleias" está marcado.

### Task 4: Ícones nos títulos dos painéis

**Files:** Modify `ProximaAssembleia.jsx`, `ListaDevedores.jsx`, `Painel.jsx` ("As suas frações"), `DetalheFracao.jsx` (Saldo, Quotas), `DetalheAssembleia.jsx` (Ordem de trabalhos, Votação), e o CSS: `.painel h2` com `display: flex; align-items: center; gap: 0.5rem`, e o ícone em `--cor-azulejo`.

- [ ] O ícone fica dentro do `<h2>`, antes do texto. Com `aria-hidden`, o nome acessível do título não muda.
- [ ] Verificar: lint, build e browser (claro e escuro, 375 px e 1280 px); contraste do verde calculado; registar a interação 18 no `REGISTO_IA.md`.
