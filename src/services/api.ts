// Arquivo: src/services/api.ts
// Função única para falar com a API usando fetch. Centraliza token, timeout e tratamento de erros.
import { API_URL } from '../config/api';

const TEMPO_LIMITE_MS = 15000;

// Erro com o código HTTP da resposta (0 = sem conexão)
export class ApiError extends Error {
  status: number;

  constructor(mensagem: string, status: number) {
    super(mensagem);
    this.name = 'ApiError';
    this.status = status;
  }
}

type Opcoes = RequestInit & { token?: string | null };

export async function request<T>(caminho: string, opcoes: Opcoes = {}): Promise<T> {
  const { token, headers, ...resto } = opcoes;

  // Cancela a requisição se o servidor demorar demais
  const controle = new AbortController();
  const temporizador = setTimeout(() => controle.abort(), TEMPO_LIMITE_MS);

  let resposta: Response;
  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      ...resto,
      signal: controle.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(headers as Record<string, string> | undefined),
      },
    });
  } catch {
    throw new ApiError('Não foi possível conectar ao servidor. Verifique sua conexão e o endereço da API.', 0);
  } finally {
    clearTimeout(temporizador);
  }

  const dados = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    // A API devolve os erros no formato { erro: "mensagem" }
    const mensagem = (dados as { erro?: string } | null)?.erro ?? 'Erro ao comunicar com o servidor.';
    throw new ApiError(mensagem, resposta.status);
  }

  return dados as T;
}

// Extrai o texto de qualquer erro para mostrar ao usuário
export function mensagemDeErro(erro: unknown, padrao = 'Ocorreu um erro inesperado.'): string {
  return erro instanceof Error ? erro.message : padrao;
}
