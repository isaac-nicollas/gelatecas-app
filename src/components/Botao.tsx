// Arquivo: src/components/Botao.tsx
// Botão padrão do app, com indicador de carregamento (evita toques repetidos durante uma requisição).
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { cores } from '../theme';

type Props = {
  titulo: string;
  onPress: () => void;
  carregando?: boolean;
  variante?: 'primario' | 'secundario' | 'perigo';
};

export function Botao({ titulo, onPress, carregando = false, variante = 'primario' }: Props) {
  return (
    <TouchableOpacity
      style={[styles.botao, styles[variante], carregando && styles.desabilitado]}
      onPress={onPress}
      disabled={carregando}
    >
      {carregando ? (
        <ActivityIndicator color={variante === 'secundario' ? cores.primaria : cores.branco} />
      ) : (
        <Text style={[styles.texto, variante === 'secundario' && styles.textoSecundario]}>{titulo}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  botao: { padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  primario: { backgroundColor: cores.primaria },
  secundario: { backgroundColor: cores.branco, borderWidth: 1, borderColor: cores.primaria },
  perigo: { backgroundColor: cores.perigo },
  desabilitado: { opacity: 0.6 },
  texto: { color: cores.branco, fontWeight: 'bold', fontSize: 16 },
  textoSecundario: { color: cores.primaria },
});
