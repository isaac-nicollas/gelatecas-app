// Arquivo: src/components/Feedback.tsx
// Faixa colorida para avisos de sucesso ou erro.
import { StyleSheet, Text, View } from 'react-native';
import { cores } from '../theme';

type Props = {
  tipo: 'sucesso' | 'erro';
  mensagem: string;
};

export function Feedback({ tipo, mensagem }: Props) {
  return (
    <View style={[styles.caixa, tipo === 'erro' ? styles.erro : styles.sucesso]}>
      <Text style={[styles.texto, { color: tipo === 'erro' ? cores.erro : cores.sucesso }]}>{mensagem}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  caixa: { padding: 12, borderRadius: 8, marginBottom: 12 },
  erro: { backgroundColor: cores.erroFundo },
  sucesso: { backgroundColor: cores.sucessoFundo },
  texto: { fontSize: 14, fontWeight: '600', textAlign: 'center' },
});
