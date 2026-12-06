// Arquivo: src/app/(app)/livro/[id].tsx
import { Ionicons } from "@expo/vector-icons";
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
  const ehDoacao = livro.tipo === "doacao";
  const textoAcaoStatus = disponivel
    ? ehDoacao
      ? "Marcar como doado"
      : "Marcar como trocado"
    : "Reativar livro";

  return (
    <ScrollView contentContainerStyle={styles.conteudo}>
      {aviso && <Feedback tipo={aviso.tipo} mensagem={aviso.mensagem} />}

      {/* Cartão Principal com Capa e Informações */}
      <View style={styles.cartao}>
        <View
          style={[
            styles.capaDestaque,
            ehDoacao ? styles.capaDoacao : styles.capaTroca,
          ]}
        >
          <Ionicons
            name={ehDoacao ? "book" : "swap-horizontal"}
            size={44}
            color={ehDoacao ? cores.primaria : cores.troca}
          />
        </View>

        <Text style={styles.categoriaTag}>
          {livro.categoria.nome.toUpperCase()}
        </Text>
        <Text style={styles.titulo}>{livro.titulo}</Text>
        <Text style={styles.autor}>{livro.autor}</Text>

        <View style={styles.selos}>
          <Text
            style={[
              styles.selo,
              ehDoacao ? styles.seloDoacao : styles.seloTroca,
            ]}
          >
            {ROTULO_TIPO[livro.tipo]}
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

        {/* Destaque do Local de Retirada */}
        <View style={styles.caixaLocal}>
          <View style={styles.iconeLocal}>
            <Ionicons name="location" size={20} color={cores.primaria} />
          </View>
          <View style={styles.localTextos}>
            <Text style={styles.localRotulo}>Local de retirada</Text>
            <Text style={styles.localValor}>{livro.local_retirada}</Text>
          </View>
        </View>

        <Text style={styles.secao}>Sobre o livro</Text>
        <Text style={styles.texto}>
          {livro.descricao?.trim() || "Nenhuma descrição adicional informada."}
        </Text>
      </View>

      {/* Cartão de Contato do Dono */}
      <View style={styles.cartao}>
        <Text style={styles.secaoTopo}>Disponibilizado por</Text>

        <View style={styles.linhaContato}>
          <View style={styles.iconeContato}>
            <Ionicons name="person" size={18} color={cores.primaria} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.contatoNome}>{livro.dono.nome}</Text>
            <Text style={styles.contatoSub}>
              {livro.dono.tipo_vinculo === "servidor"
                ? "Servidor IFMA"
                : "Aluno IFMA"}
            </Text>
          </View>
        </View>

        <View style={[styles.linhaContato, { marginTop: 12 }]}>
          <View style={styles.iconeContato}>
            <Ionicons name="call" size={18} color={cores.primaria} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.contatoSub}>Telefone / WhatsApp</Text>
            <Text style={styles.contatoNome}>
              {livro.dono.telefone ? livro.dono.telefone : "Não informado"}
            </Text>
          </View>
        </View>
      </View>

      {/* Ações exclusivas do dono (RN03) */}
      {ehDono && (
        <View style={styles.acoes}>
          <Botao
            titulo="Editar livro"
            icone="create-outline"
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
            icone={disponivel ? "checkmark-circle-outline" : "refresh-outline"}
            variante="secundario"
            onPress={alternarStatus}
            carregando={processando}
          />
          <Botao
            titulo="Excluir livro"
            icone="trash-outline"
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
  conteudo: { padding: 18, paddingBottom: 40 },
  cartao: {
    backgroundColor: cores.branco,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: cores.borda,
    elevation: 2,
    shadowColor: "#0f172a",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  capaDestaque: {
    height: 110,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  capaDoacao: { backgroundColor: cores.primariaClara },
  capaTroca: { backgroundColor: cores.trocaFundo },
  categoriaTag: {
    fontSize: 11,
    fontWeight: "800",
    color: cores.primaria,
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  titulo: { fontSize: 22, fontWeight: "800", color: cores.texto },
  autor: {
    fontSize: 15,
    color: cores.textoSuave,
    marginTop: 2,
    marginBottom: 12,
  },
  selos: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 14 },
  selo: {
    fontSize: 12,
    fontWeight: "700",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    overflow: "hidden",
  },
  seloDoacao: { backgroundColor: cores.sucessoFundo, color: cores.sucesso },
  seloTroca: { backgroundColor: cores.trocaFundo, color: cores.troca },
  seloNeutro: { backgroundColor: "#f1f5f9", color: cores.texto },
  seloIndisponivel: { backgroundColor: cores.erroFundo, color: cores.erro },
  caixaLocal: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0fdf4",
    borderWidth: 1,
    borderColor: "#bbf7d0",
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  iconeLocal: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: cores.branco,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  localTextos: { flex: 1 },
  localRotulo: { fontSize: 12, color: cores.textoSuave },
  localValor: {
    fontSize: 15,
    fontWeight: "700",
    color: cores.texto,
    marginTop: 1,
  },
  secao: {
    fontSize: 14,
    fontWeight: "700",
    color: cores.texto,
    marginBottom: 4,
  },
  secaoTopo: {
    fontSize: 14,
    fontWeight: "700",
    color: cores.texto,
    marginBottom: 12,
  },
  texto: { fontSize: 15, color: cores.textoSuave, lineHeight: 22 },
  linhaContato: { flexDirection: "row", alignItems: "center" },
  iconeContato: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: cores.primariaClara,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  contatoNome: { fontSize: 15, fontWeight: "700", color: cores.texto },
  contatoSub: { fontSize: 12, color: cores.textoSuave },
  acoes: { marginTop: 4 },
});
