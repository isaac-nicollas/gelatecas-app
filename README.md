# Gelatecas — App Mobile

Aplicativo mobile do **Gelatecas**: troca e doação de livros entre alunos e servidores do IFMA Campus Timon,
incentivando a leitura e a circulação de livros didáticos, técnicos e literários.

- **API (backend):** [gelatecas-api](https://github.com/isaac-nicollas/gelatecas-api) (Node.js + PostgreSQL)
- **Integrantes:** Isaac Nicollas Sousa Silva e Ismael Lucas Sousa Silva
- **Disciplina:** Desenvolvimento Full Stack Mobile — IFMA Campus Timon

## Funcionalidades

- Cadastro e login (aluno ou servidor); a sessão fica salva e o usuário continua logado ao reabrir o app.
- Lista de livros disponíveis, com busca por título/autor e filtros por categoria e tipo (doação ou troca).
- Detalhes do livro, com o local de retirada e o contato de quem o disponibilizou.
- **CRUD de livros:** cadastrar, listar, editar e excluir (somente o dono pode editar e excluir).
- Marcar um livro como doado/trocado (indisponível) e reativá-lo.
- Tela "Meus livros" e tela de perfil com logout.
- Validação dos formulários, mensagens de sucesso e de erro, e estados de carregamento.

## Tecnologias

| Camada | Tecnologia |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegação | Expo Router (rotas por arquivos, grupos protegidos e abas) |
| Estado global | Context API (`AuthContext`) + `useState`/`useEffect` |
| Comunicação com a API | `fetch` (função `request` com timeout e tratamento de erros) |
| Sessão | `expo-secure-store` (celular) e `localStorage` (navegador) |
| Ícones | `@expo/vector-icons` |

## Pré-requisitos

- Node.js 20 ou superior
- **A API do [gelatecas-api](https://github.com/isaac-nicollas/gelatecas-api) rodando** (siga o README dela)
- Aplicativo **Expo Go** no celular (celular e computador na **mesma rede Wi-Fi**)

## Como executar

```bash
# 1. Dependências
npm install

# 2. Endereço da API
cp .env.example .env          # Windows: copy .env.example .env
#    edite o .env e coloque o IP do computador:
#    EXPO_PUBLIC_API_URL=http://192.168.0.10:3000/api

# 3. Iniciar o app
npx expo start -c
```

Escaneie o QR Code com o Expo Go (no iPhone, pela câmera). Também é possível pressionar `a` (emulador Android)
ou `w` (navegador) no terminal.

**Descobrir o IP do computador:** `ipconfig` (Windows) ou `hostname -I` (Linux). Teste antes no navegador do celular:
`http://SEU_IP:3000/api/saude`.

**Login de exemplo** (depois de rodar `npm run db:seed` na API): `aluno@ifma.edu.br` / `123456`.

## Variável de ambiente

| Variável | Descrição |
|---|---|
| `EXPO_PUBLIC_API_URL` | Endereço da API, terminando em `/api`. Celular físico: `http://IP-DO-PC:3000/api`. Emulador Android: `http://10.0.2.2:3000/api`. Simulador iOS/navegador: `http://localhost:3000/api` |

Sempre que mudar o `.env`, reinicie com `npx expo start -c`.

## Telas e rotas

| Rota | Arquivo | Descrição |
|---|---|---|
| `/login` | `src/app/(auth)/login.tsx` | Login |
| `/cadastro` | `src/app/(auth)/cadastro.tsx` | Cadastro de usuário |
| `/` | `src/app/(app)/(tabs)/index.tsx` | Início: lista, busca e filtros |
| `/meus-livros` | `src/app/(app)/(tabs)/meus-livros.tsx` | Livros do usuário, com editar e excluir |
| `/perfil` | `src/app/(app)/(tabs)/perfil.tsx` | Dados do usuário e logout |
| `/livro/novo` | `src/app/(app)/livro/novo.tsx` | Cadastrar livro |
| `/livro/[id]` | `src/app/(app)/livro/[id].tsx` | Detalhes, status e exclusão |
| `/livro/editar/[id]` | `src/app/(app)/livro/editar/[id].tsx` | Editar livro |

As telas dentro de `(app)` são protegidas: sem token, o app redireciona para o login.

## Estrutura do projeto

```
src/
├── app/                  telas (Expo Router)
│   ├── _layout.tsx       AuthProvider + navegação raiz
│   ├── (auth)/           telas públicas (login e cadastro)
│   └── (app)/            telas protegidas (abas e telas de livro)
├── components/           Botao, CampoTexto, Chip, Feedback, Estados, LivroCard, LivroForm
├── context/AuthContext   Context API: token, usuário, entrar, sair e apiFetch
├── services/api.ts       função request (fetch)
├── utils/                validacao.ts, armazenamento.ts e alerta.ts
├── config/api.ts         URL da API
├── types/                tipos TypeScript
└── theme.ts              cores
```

## Como o app se comunica com a API

1. O `AuthContext` guarda o token e o usuário e oferece o `apiFetch`, um `fetch` que já envia o cabeçalho
   `Authorization: Bearer <token>`.
2. Se a API responder 401 (token expirado), o app encerra a sessão e volta ao login.
3. Os erros da API (`{ "erro": "mensagem" }`) aparecem na tela como avisos; falhas de rede mostram a opção
   "Tentar novamente".

## Problemas comuns

| Problema | Solução |
|---|---|
| "Não foi possível conectar ao servidor" | Confira o IP no `.env`, reinicie com `npx expo start -c` e teste `http://SEU_IP:3000/api/saude` no navegador do celular. Libere a porta 3000 no firewall |
| Erro `ENOSPC` no Linux | Aumente o limite: `echo fs.inotify.max_user_watches=524288 \| sudo tee -a /etc/sysctl.conf && sudo sysctl -p` |
| Expo Go informa versão incompatível | Atualize o Expo Go na loja de aplicativos |
