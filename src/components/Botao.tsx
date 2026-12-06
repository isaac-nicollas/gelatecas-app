// Arquivo: src/components/Botao.tsx
import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
} from "react-native";
import { cores } from "../theme";

type Props = {
  titulo: string;
  onPress: () => void;
  carregando?: boolean;
  variante?: "primario" | "secundario" | "perigo";
  icone?: keyof typeof Ionicons.glyphMap;
};

export function Botao({
  titulo,
  onPress,
  carregando = false,
  variante = "primario",
  icone,
}: Props) {
  const corConteudo = variante === "secundario" ? cores.primaria : cores.branco;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={[
        styles.botao,
        styles[variante],
        carregando && styles.desabilitado,
      ]}
      onPress={onPress}
      disabled={carregando}
    >
      {carregando ? (
        <ActivityIndicator color={corConteudo} />
      ) : (
        <>
          {icone && (
            <Ionicons
              name={icone}
              size={18}
              color={corConteudo}
              style={styles.icone}
            />
          )}
          <Text
            style={[
              styles.texto,
              variante === "secundario" && styles.textoSecundario,
            ]}
          >
            {titulo}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  botao: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 12,
    marginTop: 8,
  },
  primario: {
    backgroundColor: cores.primaria,
    elevation: 2,
    shadowColor: cores.primaria,
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  secundario: {
    backgroundColor: cores.branco,
    borderWidth: 1.5,
    borderColor: cores.primaria,
  },
  perigo: { backgroundColor: cores.perigo },
  desabilitado: { opacity: 0.6 },
  icone: { marginRight: 8 },
  texto: { color: cores.branco, fontWeight: "700", fontSize: 15 },
  textoSecundario: { color: cores.primaria },
});
