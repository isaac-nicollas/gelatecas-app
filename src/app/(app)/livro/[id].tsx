// Arquivo: src/app/(app)/livro/[id].tsx
// Tela de detalhes do livro. Será implementada na Fase 4 (detalhes, marcar como doado e excluir).
import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { cores } from '../../../theme';

export default function DetalhesLivroScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <View style={styles.tela}>
      <Text style={styles.titulo}>Livro #{id}</Text>
      <Text style={styles.texto}>A tela de detalhes será concluída na Fase 4.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, padding: 24, backgroundColor: cores.fundo },
  titulo: { fontSize: 22, fontWeight: 'bold', color: cores.texto, marginBottom: 8 },
  texto: { color: cores.textoSuave, fontSize: 16 },
});
