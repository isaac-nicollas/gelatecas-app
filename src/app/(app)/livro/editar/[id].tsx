import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Alert } from "react-native";
import { Carregando, EstadoErro } from "../../../../components/Estados";
import { LivroForm } from "../../../../components/LivroForm";
import { useAuth } from "../../../../context/AuthContext";
import { mensagemDeErro } from "../../../../services/api";
import type { Categoria, Livro, NovoLivro } from "../../../../types";

export default function EditarLivroScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { apiFetch } = useAuth();

  const [livro, setLivro] = useState<Livro | null>(null);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;
    Promise.all([
      apiFetch<Livro>(`/livros/${id}`),
      apiFetch<Categoria[]>("/categorias"),
    ])
      .then(([dadosLivro, dadosCategorias]) => {
        if (!ativo) return;
        setLivro(dadosLivro);
        setCategorias(dadosCategorias);
      })
      .catch((e) => {
        if (ativo)
          setErro(mensagemDeErro(e, "Erro ao carregar os dados do livro."));
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [apiFetch, id, tentativa]);

  const salvar = useCallback(
    async (dados: NovoLivro) => {
      await apiFetch(`/livros/${id}`, {
        method: "PUT",
        body: JSON.stringify(dados),
      });
      Alert.alert("Sucesso!", "Livro atualizado com sucesso!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    },
    [apiFetch, id],
  );

  if (carregando) return <Carregando />;
  if (erro || !livro) {
    return (
      <EstadoErro
        mensagem={erro ?? "Livro não encontrado."}
        aoTentarNovamente={() => {
          setErro(null);
          setCarregando(true);
          setTentativa((t) => t + 1);
        }}
      />
    );
  }

  return (
    <LivroForm
      categorias={categorias}
      textoBotao="Salvar alterações"
      valoresIniciais={{
        titulo: livro.titulo,
        autor: livro.autor,
        descricao: livro.descricao ?? "",
        categoria_id: livro.categoria.id,
        condicao: livro.condicao,
        tipo: livro.tipo,
        local_retirada: livro.local_retirada,
      }}
      onSubmit={salvar}
    />
  );
}
