# Clube Delivery — Front-end

[![CI](https://github.com/FernandoErivan/clube-delivery/actions/workflows/ci.yml/badge.svg)](https://github.com/FernandoErivan/clube-delivery/actions/workflows/ci.yml)

Clube de promoções e cupons para uma empresa de entregas. Os clientes descobrem promoções de restaurantes parceiros, pegam o cupom e usam no pedido; a administração cadastra parceiros e promoções e acompanha os resultados.

É um projeto **em produção**, dividido em dois repositórios: este (interface web) e a [API do back-end](https://github.com/FernandoErivan/delivery-club).

## Demonstração

| | |
| --- | --- |
| Front-end (Vercel) | **https://clube-delivery.vercel.app** |
| API (Render) | https://delivery-club.onrender.com |
| Back-end (código) | https://github.com/FernandoErivan/delivery-club |

> A API roda no plano gratuito do Render, que **hiberna após um período sem uso**. O primeiro acesso depois de um tempo parado pode levar cerca de um minuto para responder; o front já espera por isso (timeout de 60 s) e depois funciona normalmente.

## Capturas de tela

As imagens abaixo usam dados de demonstração.

<p align="center">
  <img src="docs/screenshots/home-desktop.png" alt="Página inicial no computador: busca em destaque, atalhos de categoria e ilustração" width="860">
</p>

<p align="center">
  <img src="docs/screenshots/home-mobile.png" alt="Página inicial no celular, com barra de abas fixa na parte de baixo" width="260">
  &nbsp;&nbsp;
  <img src="docs/screenshots/filtro-categoria-mobile.png" alt="Filtro por categoria aplicado no celular" width="260">
</p>

<p align="center">
  <img src="docs/screenshots/promocao-desktop.png" alt="Detalhe de uma promoção com o botão Pegar cupom" width="700">
  <br>
  <sub>Detalhe da promoção</sub>
</p>

<p align="center">
  <img src="docs/screenshots/meus-cupons-desktop.png" alt="Área Meus cupons, com abas por status e código do cupom" width="700">
  <br>
  <sub>Área do cliente: Meus cupons</sub>
</p>

<p align="center">
  <img src="docs/screenshots/admin-estabelecimentos-desktop.png" alt="Painel administrativo: lista de estabelecimentos com filtros" width="700">
  <br>
  <sub>Painel administrativo</sub>
</p>

## Funcionalidades

**Qualquer visitante**
- Ver as promoções ativas, com busca por texto, atalhos de categoria e paginação.
- Abrir o detalhe de uma promoção e conhecer os restaurantes parceiros e as promoções de cada um.
- Criar conta, entrar e **recuperar a senha** por e-mail (telas de pedido do link e de nova senha).

**Cliente logado**
- **Pegar o cupom** de uma promoção (um por pessoa em cada promoção; a regra é garantida pelo back-end).
- **Meus cupons**: lista com filtro por status (disponíveis, utilizados, expirados), cópia do código e uso do cupom com confirmação.
- Editar nome e telefone no perfil e **trocar a senha** (a sessão atual continua logada; os outros aparelhos são desconectados).

**Administrador**
- Painel com indicadores: usuários, estabelecimentos, promoções ativas, cupons resgatados e usados, taxa de conversão e promoções mais resgatadas.
- Cadastro, edição e remoção de **estabelecimentos**, com categorias pré-definidas agrupadas (refeições, lanches rápidos, doces e cafés).
- Cadastro, edição, remoção e mudança de status (ativa, pausada, encerrada) das **promoções**.

### Rotas

| Rota | Acesso | O que mostra |
| --- | --- | --- |
| `/` | público | Busca, categorias e promoções ativas |
| `/promocoes/$id` | público | Detalhe da promoção e botão para pegar o cupom |
| `/estabelecimentos`, `/estabelecimentos/$id` | público | Restaurantes parceiros e suas promoções |
| `/login`, `/cadastro` | público | Entrar e criar conta |
| `/esqueci-senha`, `/redefinir-senha` | público | Recuperação de senha |
| `/saiu` | público | Confirmação de que a sessão foi encerrada |
| `/meus-cupons`, `/perfil` | logado | Área do cliente |
| `/admin`, `/admin/promocoes`, `/admin/estabelecimentos` | administrador | Painel de gestão |

## Stack

| Área | Tecnologias |
| --- | --- |
| Framework | React 19, TanStack Start e TanStack Router (rotas por arquivo, renderização no servidor com Nitro) |
| Dados | TanStack Query (cache, paginação, invalidação após mutações), Axios |
| Formulários | React Hook Form e Zod |
| Interface | Tailwind CSS v4, shadcn/ui (Radix UI), lucide-react, Sonner |
| Testes | Vitest, Testing Library, jsdom |
| Qualidade | TypeScript, ESLint, Prettier e GitHub Actions (integração contínua) |
| Hospedagem | Vercel (front-end), Render (API) e Neon (PostgreSQL) |

## Decisões técnicas

- **Camada de serviços separada da interface.** Toda chamada HTTP fica em `src/services` e os tipos em `src/services/types.ts` espelham os DTOs da API. As telas só consomem esses serviços.
- **Sessão com JWT.** O token e a data de expiração ficam no `localStorage`; um interceptor do Axios envia o `Authorization: Bearer`. Se a API responder 401 fora das rotas de autenticação, a sessão local é limpa e a pessoa é levada ao login com `?redirect=` para voltar de onde parou.
- **Logout que revoga o token.** Sair chama a API para invalidar o token e leva a `/saiu`. A navegação acontece *antes* de limpar a sessão, para nenhuma guarda de rota enxergar "sem usuário" no meio do caminho. Isso corrige um laço infinito de redirecionamento que já aconteceu e hoje tem testes de regressão.
- **Troca de senha sem derrubar a sessão.** A troca invalida todos os tokens antigos no servidor, então a API devolve um token novo e o front o guarda **na hora**, antes de qualquer outra chamada; senão a próxima requisição levaria 401 e deslogaria a pessoa. Erros de regra (senha atual incorreta) chegam como 422 com o campo em `fields` e aparecem embaixo do campo certo, sem encerrar a sessão.
- **Recuperação de senha sem vazar informação.** A tela mostra sempre a mesma confirmação, exista ou não uma conta com aquele e-mail, e valida o formato antes de chamar a API.
- **Erros legíveis.** `getApiErrorMessage` transforma as respostas da API (formato `ProblemDetail`, com os campos inválidos nas validações) em mensagens em português; a falta de conexão com a API tem mensagem própria.
- **Busca e filtros fluidos.** O texto digitado passa por *debounce*, as listas paginadas mantêm a página anterior na tela enquanto carregam a próxima (`keepPreviousData`) e as mutações invalidam só as consultas afetadas.
- **Categorias em um único lugar.** `src/lib/categories.ts` define a lista usada no cadastro do admin e os emojis dos atalhos da home. A API valida a mesma lista no servidor (e no banco), então o front só oferece o que o back-end aceita; por isso, mudar a lista exige alterar o back-end primeiro.
- **Design com identidade própria.** Estilo "adesivo" (borda marrom grossa e sombra sólida), com as cores do logo definidas como tokens em `src/styles.css`. Os padrões de uso (busca no topo, atalhos de categoria, cupom em destaque) vêm de apps de delivery; marca, cores e imagens são próprias.

### Acessibilidade

O foco foi tornar o site fácil para quem tem pouca prática com sites:

- Cores principais calculadas para contraste de texto de pelo menos 4,5:1 (WCAG AA), inclusive o branco sobre o vermelho dos botões, e bordas de campos de formulário com contraste de 3:1 ou mais.
- Foco de teclado visível (3 px), botões, campos e listas com no mínimo 44 px de altura, e fonte-base maior.
- No celular, barra de abas fixa na parte de baixo, com ícone **e** texto; o botão "Sair" fica sempre à vista.
- Link "Pular para o conteúdo", menu com `aria-current` no item ativo e respeito a `prefers-reduced-motion`.

Não é uma auditoria completa de acessibilidade: não foi testado com leitores de tela nem em aparelhos reais.

## Estrutura do projeto

```text
src/
├── routes/        # Páginas (uma por arquivo; o TanStack Router gera routeTree.gen.ts)
├── components/
│   ├── club/      # Componentes do produto: cabeçalho, cartão de promoção, chips, abas do celular...
│   ├── admin/     # Formulários e diálogos do painel administrativo
│   └── ui/        # Componentes base (shadcn/ui)
├── services/      # Cliente HTTP (Axios), serviços por recurso, tipos da API e armazenamento do token
├── hooks/         # useAuth, useDebounced, useEstablishmentOptions...
├── lib/           # Formatação, validação (Zod), categorias, utilitários
├── test/          # Testes automatizados
└── styles.css     # Tokens de design (cores, sombras, raios) e estilos base
public/            # Favicon, ícones e manifest
```

## Como rodar localmente

Requisitos: **Node.js 20.19+ ou 22.12+** e npm. Para usar a API localmente, suba também o [back-end](https://github.com/FernandoErivan/delivery-club) (siga o README dele).

```bash
# 1. Instale as dependências
npm ci

# 2. Configure a URL da API
cp .env.example .env.local

# 3. Inicie o servidor de desenvolvimento
npm run dev
```

Abra o endereço que o Vite mostrar no terminal.

> **Atenção:** se `VITE_API_URL` não estiver definida, o front usa por padrão a API de **produção**. Em desenvolvimento, aponte para o seu back-end local (o `.env.example` já traz `http://localhost:8081`; ajuste a porta se a sua for outra).

### Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run preview` | Serve o build localmente |
| `npm test` | Roda os testes uma vez |
| `npm run test:watch` | Testes em modo observação |
| `npm run lint` | Verifica o código com ESLint |
| `npm run format` | Formata o código com Prettier |

## Testes

São 25 testes automatizados (Vitest, Testing Library e jsdom) cobrindo os fluxos que mais quebram:

- **Autenticação e rotas protegidas:** redirecionamento único para `/login` (sem laço), acesso ao painel e logout que revoga o token.
- **Sessão expirada:** 401 em rota comum encerra a sessão e redireciona; 401 vindo do logout não.
- **Recuperação de senha:** pedido do link, validação na tela sem chamar a API, token da URL, link inválido ou expirado.
- **Troca de senha:** envia só a senha atual e a nova, guarda o token novo sem sair da tela, mostra "senha atual incorreta" no campo sem deslogar e barra na tela senhas diferentes, fracas ou iguais à atual.
- **Página `/saiu`** e **categorias** (lista sem repetições, dentro do limite do banco e com emoji próprio).

```bash
npm test
```

### Integração contínua

A cada push na `main` (inclusive os commits feitos pelo Lovable) e a cada pull request, o **GitHub Actions** (`.github/workflows/ci.yml`) roda, nesta ordem:

1. `npm ci`, que instala exatamente o que está no `package-lock.json`;
2. `tsc --noEmit`, a verificação de tipos;
3. o **ESLint**, para problemas de código (hooks usados de forma errada, `debugger` esquecido, imports proibidos...);
4. `npm test`, os 25 testes;
5. `npm run build`, o build de produção.

Qualquer passo que falhe marca a execução como reprovada. A formatação do Prettier ainda **não** é exigida pela CI: cerca de 40 arquivos antigos não foram formatados (veja os próximos passos).

## Deploy

- **Front-end na Vercel.** O Nitro detecta a Vercel e usa o preset `vercel` sozinho.
- **`VITE_API_URL` é gravada no build.** Mudar essa variável exige um novo deploy.
- **CORS.** O endereço do front precisa estar em `CORS_ALLOWED_ORIGINS` no back-end.
- **Ordem de publicação.** Quando uma mudança envolve os dois lados, publique o **back-end antes** do front.

## Back-end

A API fica em [FernandoErivan/delivery-club](https://github.com/FernandoErivan/delivery-club): Java 21, Spring Boot, Spring Security com JWT, PostgreSQL e migrations com Flyway. É ela que garante as regras de negócio, como o limite de resgates sob concorrência, o cupom único por pessoa e o uso único do cupom.

## Próximos passos

- Formatar o código antigo com `npm run format` e passar a exigir a formatação do Prettier na CI.
- Domínio próprio, para melhorar a entrega dos e-mails de recuperação de senha.

## Sobre o Lovable

O projeto foi iniciado no [Lovable](https://lovable.dev) e este repositório sincroniza com ele. Por isso, use apenas commits normais e **nunca reescreva o histórico já publicado** (veja o `AGENTS.md`).

---

Feito por [Fernando Erivan](https://github.com/FernandoErivan).
