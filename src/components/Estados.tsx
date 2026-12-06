// Arquivo: src/components/Estados.tsx
// Telas de apoio: carregando, erro (com "Tentar novamente") e lista vazia.
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { cores } from '../theme';

export function Carregando() {
  return (
    <View style={styles.centro}>
      <ActivityIndicator size="large" color={cores.primaria} />
    </View>
  );
}

export function EstadoErro({ mensagem, aoTentarNovamente }: { mensagem: string; aoTentarNovamente: () => void }) {
  return (
    <View style={styles.centro}>
      <Text style={styles.mensagemErro}>{mensagem}</Text>
      <TouchableOpacity style={styles.botao} onPress={aoTentarNovamente}>
        <Text style={styles.botaoTexto}>Tentar novamente</Text>
      </TouchableOpacity>
    </View>
  );
}

export function EstadoVazio({ mensagem }: { mensagem: string }) {
  return (
    <View style={styles.vazio}>
      <Text style={styles.mensagemVazio}>{mensagem}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: cores.fundo },
  mensagemErro: { color: cores.erro, textAlign: 'center', marginBottom: 16, fontSize: 15 },
  botao: { backgroundColor: cores.primaria, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  botaoTexto: { color: cores.branco, fontWeight: 'bold' },
  vazio: { padding: 32, alignItems: 'center' },
  mensagemVazio: { color: cores.textoSuave, textAlign: 'center', fontSize: 15 },
});
