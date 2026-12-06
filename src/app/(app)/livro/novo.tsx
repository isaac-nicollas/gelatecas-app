// Arquivo: src/app/(app)/livro/novo.tsx
// Tela de cadastro de livro (RF04): primeira funcionalidade de CRUD integrada à API.
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { Carregando, EstadoErro } from '../../../components/Estados';
import { LivroForm } from '../../../components/LivroForm';
import { useAuth } from '../../../context/AuthContext';
import { mensagemDeErro } from '../../../services/api';
import type { Categoria, NovoLivro } from '../../../types';

export default function NovoLivroScreen() {
  const { apiFetch } = useAuth();
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  // Carrega as categorias para o formulário (de novo a cada "Tentar novamente")
  useEffect(() => {
    let ativo = true;
    apiFetch<Categoria[]>('/categorias')
      .then((dados) => {
        if (ativo) setCategorias(dados);
      })
      .catch((e) => {
        if (ativo) setErro(mensagemDeErro(e, 'Erro ao carregar as categorias.'));
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, [apiFetch, tentativa]);

  // Envia o livro para a API (POST /livros). Se der erro, o LivroForm mostra a mensagem.
  const salvar = useCallback(
    async (dados: NovoLivro) => {
      await apiFetch('/livros', { method: 'POST', body: JSON.stringify(dados) });
      Alert.alert('Sucesso!', 'Livro cadastrado com sucesso!', [{ text: 'OK', onPress: () => router.back() }]);
    },
    [apiFetch],
  );

  if (carregando) return <Carregando />;
  if (erro) {
    return (
      <EstadoErro
        mensagem={erro}
        aoTentarNovamente={() => {
          setErro(null);
          setCarregando(true);
          setTentativa((t) => t + 1);
        }}
      />
    );
  }

  return <LivroForm categorias={categorias} textoBotao="Cadastrar livro" onSubmit={salvar} />;
}
