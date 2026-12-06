// Arquivo: src/components/CampoTexto.tsx
// Campo de formulário com rótulo e mensagem de erro logo abaixo.
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { cores } from '../theme';

type Props = TextInputProps & {
  rotulo: string;
  erro?: string;
};

export function CampoTexto({ rotulo, erro, style, ...resto }: Props) {
  return (
    <View style={styles.grupo}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <TextInput
        style={[styles.campo, erro ? styles.campoComErro : null, style]}
        placeholderTextColor={cores.textoSuave}
        {...resto}
      />
      {erro ? <Text style={styles.erro}>{erro}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grupo: { marginBottom: 14 },
  rotulo: { fontSize: 14, fontWeight: '600', color: cores.texto, marginBottom: 6 },
  campo: {
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.branco,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: cores.texto,
  },
  campoComErro: { borderColor: cores.erro },
  erro: { color: cores.erro, fontSize: 13, marginTop: 4 },
});
