# Gelatecas — App Mobile

Aplicativo mobile do **Gelatecas**, troca e doação de livros no IFMA Campus Timon.
React Native + Expo + Expo Router. API: repositório `gelatecas-api`.

> README completo será finalizado na entrega final.

## Como executar

Pré-requisitos: Node.js 20+, Expo Go no celular e a API do `gelatecas-api` rodando.

```bash
npm install
cp .env.example .env            # Windows: copy .env.example .env
# edite EXPO_PUBLIC_API_URL com o IP do computador, ex.: http://192.168.0.10:3000/api
npx expo start -c
```

Escaneie o QR Code com o Expo Go (celular e computador na mesma rede Wi-Fi).
Login de exemplo (após `npm run db:seed` na API): `aluno@ifma.edu.br` / `123456`.

## Estrutura

```
src/app/(auth)/          login e cadastro (públicas)
src/app/(app)/           telas protegidas (abas Início, Meus livros e Perfil; telas de livro)
src/components/          Botao, CampoTexto, Chip, Feedback, LivroCard, LivroForm, Estados
src/context/             AuthContext (Context API)
src/services/api.ts      função request (fetch)
src/utils/validacao.ts   validações dos formulários
src/config/api.ts        URL da API
src/types/               tipos TypeScript
```
