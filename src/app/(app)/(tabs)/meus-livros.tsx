// Arquivo: src/app/(app)/(tabs)/meus-livros.tsx
// Tela "Meus livros": lista os livros do usuário com atalhos de edição e exclusão (RF10 e RF11).
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  Carregando,
  EstadoErro,
  EstadoVazio,
} from "../../../components/Estados";
import { Feedback } from "../../../components/Feedback";
import { LivroCard } from "../../../components/LivroCard";
import { useAuth } from "../../../context/AuthContext";
import { mensagemDeErro } from "../../../services/api";
import { cores } from "../../../theme";
import type { Livro } from "../../../types";

export default function MeusLivrosScreen() {
  const { apiFetch } = useAuth();
  const [livros, setLivros] = useState<Livro[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      setLivros(await apiFetch<Livro[]>("/meus-livros"));
      setErro(null);
    } catch (e) {
      setErro(mensagemDeErro(e, "Erro ao carregar seus livros."));
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, [apiFetch]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  function confirmarExclusao(livro: Livro) {
    Alert.alert("Excluir livro", `Deseja excluir "${livro.titulo}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await apiFetch(`/livros/${livro.id}`, { method: "DELETE" });
            setLivros((atual) => atual.filter((item) => item.id !== livro.id));
          } catch (e) {
            setErro(mensagemDeErro(e, "Não foi possível excluir o livro."));
          }
        },
      },
    ]);
  }

  if (carregando) return <Carregando />;
  if (erro && livros.length === 0) {
    return (
      <EstadoErro
        mensagem={erro}
        aoTentarNovamente={() => {
          setErro(null);
          setCarregando(true);
          carregar();
        }}
      />
    );
  }

  return (
    <View style={styles.tela}>
      {erro && (
        <View style={styles.avisoErro}>
          <Feedback tipo="erro" mensagem={erro} />
        </View>
      )}

      <FlatList
        data={livros}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.lista}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={() => {
              setAtualizando(true);
              carregar();
            }}
          />
        }
        renderItem={({ item }) => (
          <View style={styles.item}>
            <LivroCard
              livro={item}
              mostrarStatus
              onPress={() =>
                router.push({
                  pathname: "/livro/[id]",
                  params: { id: String(item.id) },
                })
              }
            />
            <View style={styles.acoesCard}>
              <TouchableOpacity
                style={[styles.btnAcao, styles.btnEditar]}
                onPress={() =>
                  router.push({
                    pathname: "/livro/editar/[id]",
                    params: { id: String(item.id) },
                  })
                }
              >
                <Text style={styles.btnEditarTexto}>Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btnAcao, styles.btnExcluir]}
                onPress={() => confirmarExclusao(item)}
              >
                <Text style={styles.btnExcluirTexto}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <EstadoVazio mensagem="Você ainda não cadastrou livros. Toque em + para começar." />
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push("/livro/novo")}
      >
        <Text style={styles.fabTexto}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  avisoErro: { paddingHorizontal: 16, paddingTop: 12 },
  lista: { padding: 16, paddingBottom: 100 },
  item: { marginBottom: 4 },
  acoesCard: { flexDirection: "row", gap: 8, marginTop: -6, marginBottom: 12 },
  btnAcao: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  btnEditar: {
    backgroundColor: cores.branco,
    borderWidth: 1,
    borderColor: cores.primaria,
  },
  btnEditarTexto: { color: cores.primaria, fontWeight: "600", fontSize: 14 },
  btnExcluir: { backgroundColor: cores.erroFundo },
  btnExcluirTexto: { color: cores.erro, fontWeight: "600", fontSize: 14 },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: cores.primaria,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
  },
  fabTexto: { color: cores.branco, fontSize: 30, lineHeight: 34 },
});
