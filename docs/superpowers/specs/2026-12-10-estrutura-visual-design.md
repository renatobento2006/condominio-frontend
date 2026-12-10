# Estrutura visual inspirada numa app de gestão de condomínios — desenho

Data: 10/12/2026 · Projeto: CondoGest (app React em `app-condominio/`)

## Intenção

O Renato achou a app demasiado simples e deu como referência estética uma aplicação de gestão de condomínios existente. Quer o mesmo "ar" profissional **sem ficar igual** e **sem quebrar as regras das aulas** (S03–S05, S12–S13).

## Abordagens consideradas

- **A. A estrutura da referência com a identidade do CondoGest (escolhida pelo Renato):** menu lateral com ícones, rótulos em maiúsculas, sombras suaves, verde e vermelho semânticos e ícones nos títulos dos painéis. Mantém o azulejo e o latão.
- B. A mesma estrutura com laranja como cor principal. Fica mais perto da marca da referência; o laranja vivo com texto branco tem 2,8:1 de contraste (chumba o AA).
- C. Só retoques (sombras, rótulos e cores), sem mexer no menu. É o menor risco, mas também o que muda menos.

## O que muda (A)

1. **Menu lateral a partir de 64em.** O `.app` passa a ter uma grelha com duas colunas: a lateral (marca, navegação com ícone e texto, e o utilizador com o "Sair" no fundo) e o conteúdo. O item atual tem fundo azulejo claro e um traço à esquerda; o realce não depende só da cor. Abaixo de 64em fica o cabeçalho atual, em cima, também com os ícones.
2. **Ícones SVG próprios** (`componentes/Icone.jsx`, com um objeto `{ nome: caminho }`): início, assembleias, frações, quotas, votação, sair, aviso e calendário. São de linha, decorativos (`aria-hidden`) e herdam a cor com `currentColor`. Não se usa nenhuma biblioteca.
3. **Indicadores:** rótulo pequeno em maiúsculas (`text-transform` e `letter-spacing`) e número grande.
4. **Cores semânticas novas:** `--cor-sucesso` (verde, AA nos dois modos) para "Paga" e "Quotas em dia"; o vermelho do erro passa a ser também usado para "Em falta". O latão fica para "pede atenção" (assembleia aberta, pago em parte).
5. **Superfícies:** sombra suave (`--sombra`) nos painéis, cartões e indicadores; o fundo da página continua cal.
6. **Títulos dos painéis com ícone** (Próxima assembleia, Quotas, Saldo, Votação, Ordem de trabalhos).

## Regras que se mantêm

CSS próprio e mobile-first (as media queries só acrescentam), breakpoints em `em` justificados em comentário, só classes, variáveis para todas as cores, contraste AA verificado nos dois modos, o texto diz sempre o estado (a cor só reforça), foco visível, `prefers-reduced-motion`, sem bibliotecas novas.

## Fora deste trabalho

- O mapa de quotas (frações × meses) fica para uma fase seguinte, porque precisa de uma rota nova na API.
- A landing page (Fase 4).

## Deixado a quem implementa

Os desenhos exatos dos ícones, o valor da sombra e o verde (com o contraste calculado).
