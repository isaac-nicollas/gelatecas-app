import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { Botao } from "../../../components/Botao";
import { Carregando, EstadoErro } from "../../../components/Estados";
import { Feedback } from "../../../components/Feedback";
import { useAuth } from "../../../context/AuthContext";
import { mensagemDeErro } from "../../../services/api";
import { cores } from "../../../theme";
import { Livro, ROTULO_CONDICAO, ROTULO_TIPO } from "../../../types";

export default function DetalhesLivroScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { apiFetch, usuario } = useAuth();

  const [livro, setLivro] = useState<Livro | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<{
    tipo: "sucesso" | "erro";
    mensagem: string;
  } | null>(null);
  const [processando, setProcessando] = useState(false);

  const carregar = useCallback(async () => {
    try {
      const dados = await apiFetch<Livro>(`/livros/${id}`);
      setLivro(dados);
      setErro(null);
    } catch (e) {
      setErro(mensagemDeErro(e, "Não foi possível carregar o livro."));
    } finally {
      setCarregando(false);
    }
  }, [apiFetch, id]);

  // Recarrega sempre que a tela ganha foco (ex.: ao voltar da edição)
  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  async function alternarStatus() {
    if (!livro) return;
    const novoStatus =
      livro.status === "disponivel" ? "indisponivel" : "disponivel";

    setAviso(null);
    setProcessando(true);
    try {
      const atualizado = await apiFetch<Livro>(`/livros/${livro.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: novoStatus }),
      });
      setLivro(atualizado);
      setAviso({
        tipo: "sucesso",
        mensagem:
          novoStatus === "indisponivel"
            ? "Livro marcado como indisponível."
            : "Livro reativado e disponível novamente.",
      });
    } catch (e) {
      setAviso({
        tipo: "erro",
        mensagem: mensagemDeErro(e, "Erro ao alterar status."),
      });
    } finally {
      setProcessando(false);
    }
  }

  function confirmarExclusao() {
    if (!livro) return;
    Alert.alert(
      "Excluir livro",
      `Tem certeza que deseja excluir "${livro.titulo}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            setAviso(null);
            setProcessando(true);
            try {
              await apiFetch(`/livros/${livro.id}`, { method: "DELETE" });
              Alert.alert("Excluído", "Livro removido com sucesso.", [
                { text: "OK", onPress: () => router.back() },
              ]);
            } catch (e) {
              setAviso({
                tipo: "erro",
                mensagem: mensagemDeErro(
                  e,
                  "Não foi possível excluir o livro.",
                ),
              });
              setProcessando(false);
            }
          },
        },
      ],
    );
  }

  if (carregando) return <Carregando />;
  if (erro || !livro) {
    return (
      <EstadoErro
        mensagem={erro ?? "Livro não encontrado."}
        aoTentarNovamente={() => {
          setErro(null);
          setCarregando(true);
          carregar();
        }}
      />
    );
  }

  const ehDono = livro.dono.id === usuario?.id;
  const disponivel = livro.status === "disponivel";
  const textoAcaoStatus = disponivel
    ? livro.tipo === "doacao"
      ? "Marcar como doado"
      : "Marcar como trocado"
    : "Reativar livro";

  return (
    <ScrollView contentContainerStyle={styles.conteudo}>
      {aviso && <Feedback tipo={aviso.tipo} mensagem={aviso.mensagem} />}

      <View style={styles.cartao}>
        <Text style={styles.titulo}>{livro.titulo}</Text>
        <Text style={styles.autor}>{livro.autor}</Text>

        <View style={styles.selos}>
          <Text
            style={[
              styles.selo,
              livro.tipo === "doacao" ? styles.seloDoacao : styles.seloTroca,
            ]}
          >
            {ROTULO_TIPO[livro.tipo]}
          </Text>
          <Text style={[styles.selo, styles.seloNeutro]}>
            {livro.categoria.nome}
          </Text>
          <Text style={[styles.selo, styles.seloNeutro]}>
            {ROTULO_CONDICAO[livro.condicao]}
          </Text>
          <Text
            style={[
              styles.selo,
              disponivel ? styles.seloDoacao : styles.seloIndisponivel,
            ]}
          >
            {disponivel ? "Disponível" : "Indisponível"}
          </Text>
        </View>

        <Text style={styles.secao}>Descrição</Text>
        <Text style={styles.texto}>
          {livro.descricao?.trim() || "Sem descrição informada."}
        </Text>

        <Text style={styles.secao}>Local de retirada</Text>
        <Text style={styles.texto}>📍 {livro.local_retirada}</Text>
      </View>

      <View style={styles.cartao}>
        <Text style={styles.secao}>Disponibilizado por</Text>
        <Text style={styles.texto}>
          👤 {livro.dono.nome} (
          {livro.dono.tipo_vinculo === "servidor" ? "Servidor" : "Aluno"})
        </Text>
        <Text style={styles.texto}>
          📞{" "}
          {livro.dono.telefone ? livro.dono.telefone : "Telefone não informado"}
        </Text>
      </View>

      {/* RN03: somente o dono vê as ações de edição, status e exclusão */}
      {ehDono && (
        <View style={styles.acoes}>
          <Botao
            titulo="Editar livro"
            onPress={() =>
              router.push({
                pathname: "/livro/editar/[id]",
                params: { id: String(livro.id) },
              })
            }
            carregando={processando}
          />
          <Botao
            titulo={textoAcaoStatus}
            variante="secundario"
            onPress={alternarStatus}
            carregando={processando}
          />
          <Botao
            titulo="Excluir livro"
            variante="perigo"
            onPress={confirmarExclusao}
            carregando={processando}
          />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  conteudo: { padding: 20, paddingBottom: 40 },
  cartao: {
    backgroundColor: cores.branco,
    borderRadius: 10,
    padding: 18,
    marginBottom: 14,
    elevation: 2,
  },
  titulo: { fontSize: 22, fontWeight: "bold", color: cores.texto },
  autor: {
    fontSize: 16,
    color: cores.textoSuave,
    marginTop: 4,
    marginBottom: 12,
  },
  selos: { flexDirection: "row", flexWrap: "wrap", marginBottom: 8 },
  selo: {
    fontSize: 12,
    fontWeight: "600",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginRight: 6,
    marginBottom: 6,
    overflow: "hidden",
  },
  seloDoacao: { backgroundColor: cores.sucessoFundo, color: cores.sucesso },
  seloTroca: { backgroundColor: "#dbeafe", color: "#1e40af" },
  seloNeutro: { backgroundColor: "#e5e7eb", color: cores.texto },
  seloIndisponivel: { backgroundColor: cores.erroFundo, color: cores.erro },
  secao: {
    fontSize: 14,
    fontWeight: "bold",
    color: cores.texto,
    marginTop: 12,
    marginBottom: 4,
  },
  texto: { fontSize: 15, color: cores.textoSuave, lineHeight: 22 },
  acoes: { marginTop: 4 },
});
