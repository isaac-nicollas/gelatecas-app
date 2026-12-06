// Arquivo: src/context/AuthContext.tsx
// Context API: guarda o token e o usuário logado e deixa tudo disponível para qualquer tela.
import * as SecureStore from 'expo-secure-store';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ApiError, request } from '../services/api';
import type { Usuario } from '../types';

const CHAVE_TOKEN = 'gelatecas_token';
const CHAVE_USUARIO = 'gelatecas_usuario';

type AuthContextType = {
  token: string | null;
  usuario: Usuario | null;
  carregando: boolean; // true enquanto a sessão salva no aparelho está sendo lida
  entrar: (token: string, usuario: Usuario) => Promise<void>;
  sair: () => Promise<void>;
  // fetch já autenticado: envia o token e desloga o usuário se a API responder 401
  apiFetch: <T>(caminho: string, opcoes?: RequestInit) => Promise<T>;
};

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  // Ao abrir o app, recupera a sessão salva (mantém o usuário logado)
  useEffect(() => {
    async function restaurarSessao() {
      try {
        const tokenSalvo = await SecureStore.getItemAsync(CHAVE_TOKEN);
        const usuarioSalvo = await SecureStore.getItemAsync(CHAVE_USUARIO);
        if (tokenSalvo && usuarioSalvo) {
          setToken(tokenSalvo);
          setUsuario(JSON.parse(usuarioSalvo) as Usuario);
        }
      } catch (erro) {
        console.error('Erro ao restaurar a sessão:', erro);
      } finally {
        setCarregando(false);
      }
    }
    restaurarSessao();
  }, []);

  const entrar = useCallback(async (novoToken: string, novoUsuario: Usuario) => {
    await SecureStore.setItemAsync(CHAVE_TOKEN, novoToken);
    await SecureStore.setItemAsync(CHAVE_USUARIO, JSON.stringify(novoUsuario));
    setToken(novoToken);
    setUsuario(novoUsuario);
  }, []);

  const sair = useCallback(async () => {
    await SecureStore.deleteItemAsync(CHAVE_TOKEN);
    await SecureStore.deleteItemAsync(CHAVE_USUARIO);
    setToken(null);
    setUsuario(null);
  }, []);

  const apiFetch = useCallback(
    async <T,>(caminho: string, opcoes: RequestInit = {}): Promise<T> => {
      try {
        return await request<T>(caminho, { ...opcoes, token });
      } catch (erro) {
        // Token expirado ou inválido: encerra a sessão (as rotas protegidas voltam ao login)
        if (erro instanceof ApiError && erro.status === 401) await sair();
        throw erro;
      }
    },
    [token, sair],
  );

  const valor = useMemo(
    () => ({ token, usuario, carregando, entrar, sair, apiFetch }),
    [token, usuario, carregando, entrar, sair, apiFetch],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

// Atalho para usar o contexto nas telas: const { usuario, sair } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
