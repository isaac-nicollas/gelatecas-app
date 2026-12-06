// Arquivo: src/components/LivroCard.tsx
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { cores } from "../theme";
import { Livro, ROTULO_CONDICAO, ROTULO_TIPO } from "../types";

type Props = {
  livro: Livro;
  onPress: () => void;
  mostrarStatus?: boolean;
};

export function LivroCard({ livro, onPress, mostrarStatus = false }: Props) {
  const ehDoacao = livro.tipo === "doacao";

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={styles.card}
      onPress={onPress}
    >
      {/* Mini "capa" lateral colorida conforme o tipo */}
      <View
        style={[styles.capa, ehDoacao ? styles.capaDoacao : styles.capaTroca]}
      >
        <Ionicons
          name={ehDoacao ? "book" : "swap-horizontal"}
          size={26}
          color={ehDoacao ? cores.primaria : cores.troca}
        />
      </View>

      <View style={styles.corpo}>
        <View style={styles.topo}>
          <Text style={styles.titulo} numberOfLines={1}>
            {livro.titulo}
          </Text>
          <Ionicons name="chevron-forward" size={18} color={cores.textoSuave} />
        </View>

        <Text style={styles.autor} numberOfLines={1}>
          {livro.autor} · {livro.categoria.nome}
        </Text>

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
          {mostrarStatus && (
            <Text
              style={[
                styles.selo,
                livro.status === "disponivel"
                  ? styles.seloDoacao
                  : styles.seloIndisponivel,
              ]}
            >
              {livro.status === "disponivel" ? "Disponível" : "Indisponível"}
            </Text>
          )}
        </View>

        <View style={styles.rodape}>
          <View style={styles.metaItem}>
            <Ionicons
              name="location-outline"
              size={14}
              color={cores.textoSuave}
            />
            <Text style={styles.metaTexto} numberOfLines={1}>
              {livro.local_retirada}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons
              name="person-outline"
              size={14}
              color={cores.textoSuave}
            />
            <Text style={styles.metaTexto} numberOfLines={1}>
              {livro.dono.nome}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: cores.branco,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: cores.borda,
    elevation: 2,
    shadowColor: "#0f172a",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  capa: {
    width: 56,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  capaDoacao: { backgroundColor: cores.primariaClara },
  capaTroca: { backgroundColor: cores.trocaFundo },
  corpo: { flex: 1 },
  topo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  titulo: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    color: cores.texto,
    marginRight: 6,
  },
  autor: {
    fontSize: 13,
    color: cores.textoSuave,
    marginTop: 2,
    marginBottom: 8,
  },
  selos: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 8 },
  selo: {
    fontSize: 11,
    fontWeight: "700",
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
    overflow: "hidden",
  },
  seloDoacao: { backgroundColor: cores.sucessoFundo, color: cores.sucesso },
  seloTroca: { backgroundColor: cores.trocaFundo, color: cores.troca },
  seloNeutro: { backgroundColor: "#f1f5f9", color: cores.texto },
  seloIndisponivel: { backgroundColor: cores.erroFundo, color: cores.erro },
  rodape: { flexDirection: "row", gap: 12, marginTop: 2 },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flexShrink: 1,
  },
  metaTexto: { fontSize: 12, color: cores.textoSuave },
});
