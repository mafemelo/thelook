# The Look 👗

Plataforma de inspiração de moda — looks organizados por categoria, com carrossel de destaques, pesquisa, favoritos por usuário, dashboard de dados e CRUD completo via JSON Server.

Projeto desenvolvido como Trabalho Prático final da disciplina, consolidando todas as entregas do semestre em uma única aplicação.

## Informações Gerais

- **Autora:** Maria Fernanda Melo e Reis
- **Curso:** Engenharia de Software
- **Turma:** Noite - 2026

## Sobre o Projeto

O **The Look** ajuda quem quer se inspirar em combinações de roupas e acessórios. A Home apresenta os looks em destaque num carrossel, todos os looks cadastrados em cards com busca, e um dashboard com a distribuição de looks por categoria. Usuários podem criar conta, fazer login, favoritar looks e ver sua lista de favoritos. Administradores podem cadastrar, editar e excluir looks.

## Funcionalidades

### 🏠 Home (`index.html`)
- Carrossel (slider) com os looks marcados como destaque
- Cards com todos os looks: imagem, título, descrição curta, categoria e valor
- **Campo de pesquisa** — filtra os cards por título ou descrição em tempo real, sem precisar recarregar a página
- Botão de favoritar (♡ / ♥) em cada card
- Seção "Sobre o Projeto" com dados da autora

### 🔍 Detalhe do Look (`details.html`)
- Informações completas: descrição, categoria, estilo, ocasião, tendência, tags
- Onde comprar cada peça (links por loja)
- Galeria de fotos do look
- Botões de editar/excluir — **visíveis apenas para administradores**

### 📊 Dashboard (`visualizacao.html`)
- Gráfico de pizza: distribuição de looks por categoria
- Gráfico de barras: valor médio por categoria
- Construído com **Chart.js**, dados buscados em tempo real via `fetch`

### 🔐 Login e Cadastro de Usuário
- Tela de login (`modulos/login/index.html`) e de criação de conta (`modulos/login/cadastro.html`)
- Sessão mantida via `sessionStorage`
- Novas contas são criadas como usuário comum (`admin: false`) por padrão
- Header reflete o estado: "Entrar" (deslogado) ou "Olá, [nome] | Sair" (logado)

### ❤️ Favoritos
- Marcar/desmarcar um look como favorito (exige login)
- Persistência por usuário via `localStorage` (chave `favoritos_<idDoUsuario>`)
- Página dedicada "Meus Favoritos" (`favoritos.html`)

### 🛠️ Cadastro de Itens — CRUD completo (somente Administrador)
- Criar, editar e excluir looks (`cadastro_look.html`)
- Link "Cadastro" no header e acesso direto pela URL **só funcionam para `admin: true`**
- Usuário comum tentando acessar a URL diretamente recebe uma tela de "Acesso restrito"

## Tecnologias Utilizadas

- HTML5, CSS3, JavaScript (Vanilla, sem frameworks)
- Bootstrap 5.3.3 (componentes visuais e responsividade)
- Chart.js 4.4.4 (visualização de dados)
- JSON Server (API REST simulada)
- Fetch API (requisições assíncronas)
- Node.js / npm

## Estrutura de Arquivos

```
thelook/
├── package.json
├── .gitignore
├── README.md
├── db/
│   └── db.json                    → looks, categorias e usuarios
└── public/
    ├── index.html                 → Home
    ├── script.js                    → lógica da Home (pesquisa, favoritar, slider)
    ├── details.html               → Detalhe de um look
    ├── details.js                   → lógica do detalhe (favoritar, editar/excluir se admin)
    ├── cadastro_look.html         → Criar/Editar look (admin)
    ├── cadastro.js                   → lógica de criação/edição de looks
    ├── visualizacao.html          → Dashboard
    ├── visualizacao.js               → lógica dos gráficos
    ├── favoritos.html             → Meus Favoritos
    ├── favoritos.js                  → lógica da página de favoritos
    ├── styles.css                 → estilos da aplicação inteira
    ├── img/                        → imagens dos looks
    ├── assets/js/
    │   ├── login.js                → módulo de login (sessionStorage)
    │   └── cadastro-usuario.js     → criação de novas contas
    └── modulos/login/
        ├── index.html             → tela de login
        └── cadastro.html          → tela de criação de conta
```

## Estrutura de Dados (`db.json`)

### Coleção `looks` (entidade principal — 10 registros)

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | number | Identificador único |
| `titulo` | string | Nome do look |
| `descricaoCurta` | string | Resumo exibido no card |
| `descricaoCompleta` | string | Texto completo exibido no detalhe |
| `imagem` | string | Caminho da imagem principal |
| `categoria` | string | Categoria do look |
| `valor` | number | Valor estimado em reais |
| `tags` | array | Tags de estilo/ocasião/tendência |
| `destaque` | boolean | Aparece no slider da Home |
| `estilo`, `ocasiao`, `tendencia`, `combinacoes` | string | Detalhes adicionais |
| `compras` | array | Peças do look, loja e link de compra |
| `fotos` | array | Galeria de fotos do look |

### Coleção `categorias` (9 registros)
Lista de categorias disponíveis: Casual, Sporty, Streetwear, Alfaiataria, Comfy, Boho, Social, Resort, Festa.

### Coleção `usuarios` (2 registros iniciais)

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | number | Identificador único |
| `nome` | string | Nome completo |
| `login` | string | Nome de usuário |
| `senha` | string | Senha (texto puro — projeto acadêmico, sem hashing) |
| `email` | string | E-mail |
| `admin` | boolean | Define acesso ao CRUD de looks |

**Usuários de teste já cadastrados:**

| Login | Senha | Administrador |
|---|---|---|
| `admin` | `123` | Sim |
| `user` | `123` | Não |

## Como Executar

### Pré-requisitos
- [Node.js](https://nodejs.org/) instalado (inclui o `npm`)
- Editor de código (recomendado: VS Code com a extensão **Live Server**)

### 1. Instalar as dependências
Na raiz do projeto:
```bash
npm install
```

### 2. Subir o backend (JSON Server)
```bash
npm start
```
Isso inicia o servidor em `http://localhost:3000`. Deixe esse terminal aberto.

Confirme acessando no navegador: `http://localhost:3000/looks`

### 3. Abrir o front-end
Com o VS Code, clique com o botão direito em `public/index.html` → **Open with Live Server**.

> ⚠️ Não abra os arquivos com duplo clique (`file://`) — isso causa erro de segurança/CORS ao buscar dados do `localhost:3000`. Use sempre um servidor local.

### 4. Testar a aplicação
- Navegue pela Home, pesquise looks, veja o dashboard
- Crie uma conta ou entre com `user`/`123` para favoritar looks
- Entre com `admin`/`123` para cadastrar, editar e excluir looks