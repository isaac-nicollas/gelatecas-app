// Arquivo: src/types/index.ts
// Tipos TypeScript que descrevem os dados devolvidos pela API.

export type Vinculo = 'aluno' | 'servidor';
export type Tipo = 'doacao' | 'troca';
export type Condicao = 'novo' | 'bom' | 'regular' | 'desgastado';
export type StatusLivro = 'disponivel' | 'indisponivel';

export type Usuario = {
  id: number;
  nome: string;
  email: string;
  tipo_vinculo: Vinculo;
  telefone: string | null;
};

export type Categoria = {
  id: number;
  nome: string;
};

export type Livro = {
  id: number;
  titulo: string;
  autor: string;
  descricao?: string | null; // só vem no detalhe
  condicao: Condicao;
  tipo: Tipo;
  status: StatusLivro;
  local_retirada: string;
  categoria: Categoria;
  dono: { id: number; nome: string; telefone?: string | null; tipo_vinculo?: Vinculo };
  criado_em: string;
};

// Dados enviados à API ao cadastrar ou editar um livro
export type NovoLivro = {
  titulo: string;
  autor: string;
  descricao: string;
  categoria_id: number;
  condicao: Condicao;
  tipo: Tipo;
  local_retirada: string;
};

// Rótulos amigáveis para exibir na tela
export const ROTULO_TIPO: Record<Tipo, string> = { doacao: 'Doação', troca: 'Troca' };
export const ROTULO_CONDICAO: Record<Condicao, string> = {
  novo: 'Novo',
  bom: 'Bom estado',
  regular: 'Regular',
  desgastado: 'Desgastado',
};
