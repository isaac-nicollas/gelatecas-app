// Arquivo: src/app/(app)/(tabs)/perfil.tsx
import { Ionicons } from "@expo/vector-icons";
import { Alert, StyleSheet, Text, View } from "react-native";
import { Botao } from "../../../components/Botao";
import { useAuth } from "../../../context/AuthContext";
import { cores } from "../../../theme";

export default function PerfilScreen() {
  const { usuario, sair } = useAuth();

  const iniciais = (usuario?.nome ?? "U")
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  function confirmarSaida() {
    Alert.alert("Sair", "Deseja encerrar sua sessão?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Sair", style: "destructive", onPress: sair },
    ]);
  }

  return (
    <View style={styles.tela}>
      <View style={styles.cabecalhoPerfil}>
        <View style={styles.avatar}>
          <Text style={styles.avatarTexto}>{iniciais}</Text>
        </View>
        <Text style={styles.nome}>{usuario?.nome}</Text>
        <View style={styles.badgeVinculo}>
          <Text style={styles.badgeTexto}>
            {usuario?.tipo_vinculo === "servidor"
              ? "Servidor IFMA"
              : "Aluno IFMA"}
          </Text>
        </View>
      </View>

      <View style={styles.cartao}>
        <View style={styles.item}>
          <Ionicons name="mail-outline" size={20} color={cores.primaria} />
          <View style={styles.itemTextos}>
            <Text style={styles.rotulo}>E-mail</Text>
            <Text style={styles.valor}>{usuario?.email}</Text>
          </View>
        </View>

        <View style={styles.divisor} />

        <View style={styles.item}>
          <Ionicons name="call-outline" size={20} color={cores.primaria} />
          <View style={styles.itemTextos}>
            <Text style={styles.rotulo}>Telefone</Text>
            <Text style={styles.valor}>
              {usuario?.telefone || "Não informado"}
            </Text>
          </View>
        </View>

        <View style={styles.divisor} />

        <View style={styles.item}>
          <Ionicons name="school-outline" size={20} color={cores.primaria} />
          <View style={styles.itemTextos}>
            <Text style={styles.rotulo}>Campus</Text>
            <Text style={styles.valor}>IFMA — Campus Timon</Text>
          </View>
        </View>
      </View>

      <Botao
        titulo="Sair da conta"
        icone="log-out-outline"
        variante="perigo"
        onPress={confirmarSaida}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, padding: 20, backgroundColor: cores.fundo },
  cabecalhoPerfil: { alignItems: "center", marginTop: 10, marginBottom: 24 },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: cores.primaria,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    elevation: 3,
  },
  avatarTexto: { color: cores.branco, fontSize: 28, fontWeight: "800" },
  nome: { fontSize: 22, fontWeight: "800", color: cores.texto },
  badgeVinculo: {
    marginTop: 6,
    backgroundColor: cores.primariaClara,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeTexto: { color: cores.primaria, fontWeight: "700", fontSize: 12 },
  cartao: {
    backgroundColor: cores.branco,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  item: { flexDirection: "row", alignItems: "center", paddingVertical: 8 },
  itemTextos: { marginLeft: 12, flex: 1 },
  rotulo: { fontSize: 12, color: cores.textoSuave },
  valor: { fontSize: 15, fontWeight: "600", color: cores.texto, marginTop: 1 },
  divisor: { height: 1, backgroundColor: cores.borda, marginVertical: 4 },
});
