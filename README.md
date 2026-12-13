# CondoGest

Aplicação web para gerir um condomínio: assembleias e votações, quotas, frações e ocorrências.

Projeto de Programação Web (Front-End), módulo 3, IPMAIA 2026/2027.
**Autor:** Renato Bento (trabalho individual)

![Página inicial da aplicação, com as quotas em dívida, a próxima assembleia e as frações de um proprietário](docs/imagens/painel.png)

## Endereços

| O quê | Endereço |
|---|---|
| Aplicação (React) | https://condominio-frontend-indol.vercel.app |
| Página de apresentação (HTML, CSS e JavaScript) | https://condominio-frontend-landing-page.vercel.app |
| API (Laravel) | https://condominio-api-fsb4.onrender.com |
| Código da API | https://github.com/renatobento2006/condominio-api |

> A API está no plano gratuito do Render e adormece ao fim de 15 minutos sem pedidos. O primeiro acesso pode demorar cerca de um minuto. Cada vez que a API acorda, a base de dados volta aos dados de demonstração.

## Contas de teste

| Papel | Email | Palavra-passe |
|---|---|---|
| Administrador | `admin@condominio.pt` | `admin123` |
| Proprietário (João Silva, 1.º Esq) | `owner@condominio.pt` | `secret123` |
| Proprietário (Pedro Costa, 2.º Esq e 2.º Dto) | `pedro.costa@condominio.pt` | `secret123` |

São contas de demonstração, criadas pelo seeder da API.

## O que a aplicação faz

| | Proprietário | Administrador |
|---|---|---|
| **Início** | Resumo das suas quotas, da próxima assembleia e das ocorrências | Resumo do prédio e lista de devedores |
| **Assembleias** | Consulta, vota por cada uma das suas frações e vê os resultados e o quórum | Convoca e encerra assembleias, e pode registar o voto de qualquer fração |
| **Frações** | Vê as suas frações e paga as quotas, no total ou em parte | Vê todas, regista proprietários e lança as quotas do mês |
| **Ocorrências** | Regista problemas e acompanha o estado | Vê todas e muda o estado (aberta, em resolução, resolvida) |

Uma votação só é válida com quórum, que é metade das frações mais uma. O prédio desenhado na página da assembleia mostra-o: cada janela acesa é uma fração que já votou. Vê-se quem votou, mas não o sentido do voto.

Não há registo público. Num condomínio, é o administrador que cria as contas dos proprietários.

## Como correr no computador

É preciso ter o [Node.js](https://nodejs.org) (22.22 ou mais recente), o PHP 8.2 ou mais recente com a extensão SQLite, o [Composer](https://getcomposer.org) e o Git. Os comandos são para o PowerShell.

**1. Descarregar os dois repositórios para a mesma pasta**

```powershell
git clone https://github.com/renatobento2006/condominio-api.git
git clone https://github.com/renatobento2006/condominio-frontend.git
```

**2. Preparar a API**

```powershell
cd condominio-api
composer install
Copy-Item .env.example .env
php artisan key:generate
php artisan migrate --seed
```

Se o último comando perguntar se deve criar o ficheiro `database.sqlite`, responder `yes`.

**3. Preparar e arrancar a aplicação**

```powershell
cd ..\condominio-frontend\app-condominio
npm install
Copy-Item .env.example .env
npm run dev:all
```

O `npm run dev:all` arranca a API (porta 8000) e o React (porta 5173) ao mesmo tempo. Depois é só abrir http://localhost:5173.

**4. Página de apresentação**

Não precisa de instalação, mas tem de ser aberta através de um servidor: se o ficheiro for aberto com duplo clique, o browser bloqueia as legendas do vídeo. A partir da pasta `condominio-frontend`:

```powershell
cd landing-page
php -S localhost:8080
```

### Outros comandos

| Comando | Pasta | Para que serve |
|---|---|---|
| `npm run build` | `app-condominio` | Criar a versão de produção |
| `npm run lint` | `app-condominio` | Procurar erros no código (Oxlint) |
| `php artisan test` | `condominio-api` | Correr os 50 testes da API |
| `php artisan migrate:fresh --seed` | `condominio-api` | Apagar tudo e repor os dados de demonstração |

## Tecnologias

- **Aplicação:** React 19, React Router 8 e Vite 8. O CSS é próprio, sem bibliotecas de componentes.
- **Página de apresentação:** HTML, CSS e JavaScript, sem frameworks.
- **API:** Laravel 12 com Sanctum (autenticação por token) e SQLite.
- **Publicação:** Vercel (os dois sites) e Render (a API, com Docker).

## Organização do código

```text
condominio-frontend/
├── app-condominio/          Aplicação React
│   └── src/
│       ├── main.jsx         Rotas
│       ├── api.js           Único ficheiro que faz pedidos à API
│       ├── index.css        Estilos e variáveis de cor
│       ├── paginas/         Uma página por rota
│       ├── componentes/     Peças usadas nas páginas
│       ├── hooks/           useDados (pedidos GET) e useTitulo
│       ├── sessao/          Login, logout e dados do utilizador
│       └── utils/           Formatar datas e moeda, e desenhar o prédio
├── landing-page/            Página de apresentação
│   ├── index.html
│   ├── css/  js/
│   └── assets/              Letra, vídeo e legendas
├── docs/                    Planeamento do design e imagem deste ficheiro
├── README.md
└── REGISTO_IA.md            Registo do uso de inteligência artificial
```

## Ligação à API

Todos os pedidos passam pela função `pedido()`, em [`api.js`](app-condominio/src/api.js). Ela junta o token, envia e lê JSON e transforma as respostas de erro num `ErroAPI`. O endereço da API vem da variável `VITE_API_URL`.

| Pedido | Para quê | Quem |
|---|---|---|
| `POST /login`, `POST /logout`, `GET /user` | Sessão | Todos |
| `GET /assemblies`, `GET /assemblies/{id}` | Consultar assembleias | Todos |
| `GET /assemblies/{id}/results` | Resultados e quórum | Todos |
| `POST /assemblies/{id}/votes` | Votar | Dono da fração ou administrador |
| `POST /assemblies`, `POST /assemblies/{id}/close` | Convocar e encerrar | Administrador |
| `GET /apartments`, `GET /apartments/{id}` | Frações e quotas | Administrador: todas. Proprietário: as suas |
| `POST /fees/{id}/pay` | Pagar uma quota | Dono da fração ou administrador |
| `POST /fees` | Lançar as quotas do mês | Administrador |
| `POST /owners` | Registar um proprietário | Administrador |
| `GET /incidents`, `POST /incidents` | Ver e registar ocorrências | Administrador: todas. Proprietário: as suas |
| `PATCH /incidents/{id}` | Mudar o estado de uma ocorrência | Administrador |

As permissões são verificadas na API. Esconder um botão no React só torna a página mais simples, não protege nada.

As páginas tratam os estados de carregamento, erro, lista vazia e sucesso. Quando a API recusa um formulário (422), cada mensagem aparece junto ao campo respetivo. Se o token deixar de ser válido (401), a aplicação volta ao login.

## Onde está cada requisito

| Requisito | Onde |
|---|---|
| R1 · Página de apresentação | [`landing-page/`](landing-page) |
| R2 · Vídeo com legendas | [`promo.webm` e `promo.mp4`](landing-page/assets/media), legendas em [`promo.pt.vtt`](landing-page/assets/media/promo.pt.vtt) e transcrição na página |
| R3 · JavaScript sem frameworks | [`main.js`](landing-page/js/main.js): prédio interativo e validação do formulário |
| R4 · Aplicação em React | [`app-condominio/`](app-condominio) |
| R5 · Consumo da API | [`api.js`](app-condominio/src/api.js), com leitura e escrita (tabela acima) |
| R6 · Acessibilidade | Secção seguinte |
| R7 · Publicação e Git | Endereços no início deste ficheiro |
| R8 · Documentação | Este ficheiro e [`REGISTO_IA.md`](REGISTO_IA.md) |

## Acessibilidade

- Lighthouse, categoria Acessibilidade: **100** na página de apresentação (12/12/2026) e **100** na aplicação (10/12/2026, antes das páginas de ocorrências e de administração das frações).
- Validador do W3C: zero erros na página de apresentação.
- Tudo se usa com o teclado, com o foco sempre visível.
- Os erros dos formulários estão ligados aos campos (`aria-invalid` e `aria-describedby`), e os estados nunca são indicados só pela cor.
- Há modo claro e escuro, e as animações respeitam a opção "reduzir movimento" do sistema.
- As páginas adaptam-se a ecrãs a partir de 320 px de largura.

## Limitações conhecidas

- O pagamento de quotas é só um registo. Não há ligação a um sistema de pagamentos.
- O formulário da página de apresentação valida os dados, mas não os envia. A própria página avisa disso.
- Na versão publicada, as alterações perdem-se quando a API adormece.
- A narração do vídeo é uma voz sintética.

## Uso de inteligência artificial

Este projeto foi feito com ajuda do Claude Code. Os pedidos, as respostas, os erros encontrados e a forma como verifiquei cada parte estão em [`REGISTO_IA.md`](REGISTO_IA.md).
