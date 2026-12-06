// Arquivo: src/app/(app)/livro/editar/[id].tsx
// Tela de edição do livro. Será implementada na Fase 4 reutilizando o componente LivroForm.
import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { cores } from '../../../../theme';

export default function EditarLivroScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <View style={styles.tela}>
      <Text style={styles.titulo}>Editar livro #{id}</Text>
      <Text style={styles.texto}>A tela de edição será concluída na Fase 4.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, padding: 24, backgroundColor: cores.fundo },
  titulo: { fontSize: 22, fontWeight: 'bold', color: cores.texto, marginBottom: 8 },
  texto: { color: cores.textoSuave, fontSize: 16 },
});
