// Arquivo: src/utils/validacao.ts
// Validações dos formulários. Cada função devolve um objeto { campo: "mensagem de erro" }.
// Se o objeto voltar vazio, os dados estão válidos.
import type { Condicao, Tipo, Vinculo } from '../types';

export type Erros = Record<string, string>;

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Telefone é opcional; se informado, precisa ter 10 ou 11 dígitos
function telefoneValido(telefone: string) {
  const digitos = telefone.replace(/\D/g, '');
  return digitos.length === 10 || digitos.length === 11;
}

export function validarLogin(dados: { email: string; senha: string }): Erros {
  const erros: Erros = {};
  if (!REGEX_EMAIL.test(dados.email.trim())) erros.email = 'Informe um e-mail válido.';
  if (!dados.senha) erros.senha = 'Informe a senha.';
  return erros;
}

export function validarCadastro(dados: {
  nome: string;
  email: string;
  telefone: string;
  vinculo: Vinculo | '';
  senha: string;
  confirmarSenha: string;
}): Erros {
  const erros: Erros = {};
  if (dados.nome.trim().length < 2) erros.nome = 'Informe seu nome completo.';
  if (!REGEX_EMAIL.test(dados.email.trim())) erros.email = 'Informe um e-mail válido.';
  if (dados.telefone.trim() && !telefoneValido(dados.telefone)) erros.telefone = 'Telefone deve ter 10 ou 11 dígitos.';
  if (!dados.vinculo) erros.vinculo = 'Escolha seu vínculo com o campus.';
  if (dados.senha.length < 6) erros.senha = 'A senha deve ter ao menos 6 caracteres.';
  if (dados.confirmarSenha !== dados.senha) erros.confirmarSenha = 'As senhas não conferem.';
  return erros;
}

export function validarLivro(dados: {
  titulo: string;
  autor: string;
  descricao: string;
  categoriaId: number | null;
  condicao: Condicao | '';
  tipo: Tipo | '';
  localRetirada: string;
}): Erros {
  const erros: Erros = {};
  if (dados.titulo.trim().length < 3) erros.titulo = 'O título deve ter ao menos 3 caracteres.';
  if (dados.autor.trim().length < 3) erros.autor = 'O autor deve ter ao menos 3 caracteres.';
  if (dados.categoriaId === null) erros.categoria = 'Selecione uma categoria.';
  if (!dados.tipo) erros.tipo = 'Escolha entre doação e troca.';
  if (!dados.condicao) erros.condicao = 'Selecione a condição do livro.';
  if (dados.localRetirada.trim().length < 2) erros.localRetirada = 'Informe o local de retirada.';
  if (dados.descricao.length > 500) erros.descricao = 'A descrição deve ter no máximo 500 caracteres.';
  return erros;
}
