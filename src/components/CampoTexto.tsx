// Arquivo: src/components/CampoTexto.tsx
import { Ionicons } from "@expo/vector-icons";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { cores } from "../theme";

type Props = TextInputProps & {
  rotulo: string;
  erro?: string;
  icone?: keyof typeof Ionicons.glyphMap;
};

export function CampoTexto({ rotulo, erro, icone, style, ...resto }: Props) {
  return (
    <View style={styles.grupo}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <View style={[styles.caixa, erro ? styles.caixaErro : null]}>
        {icone && (
          <Ionicons
            name={icone}
            size={20}
            color={cores.textoSuave}
            style={styles.icone}
          />
        )}
        <TextInput
          style={[styles.campo, style]}
          placeholderTextColor={cores.textoSuave}
          {...resto}
        />
      </View>
      {erro ? <Text style={styles.erro}>{erro}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grupo: { marginBottom: 14 },
  rotulo: {
    fontSize: 13,
    fontWeight: "700",
    color: cores.texto,
    marginBottom: 6,
  },
  caixa: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: cores.borda,
    backgroundColor: cores.branco,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  caixaErro: { borderColor: cores.erro, backgroundColor: "#fff5f5" },
  icone: { marginRight: 8 },
  campo: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: cores.texto,
  },
  erro: { color: cores.erro, fontSize: 12, marginTop: 4, fontWeight: "500" },
});
