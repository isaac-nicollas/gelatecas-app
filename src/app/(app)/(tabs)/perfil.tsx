// Arquivo: src/app/(app)/(tabs)/perfil.tsx
// Tela Perfil: mostra os dados do usuário (vindos do AuthContext) e permite sair (RF03).
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Botao } from '../../../components/Botao';
import { useAuth } from '../../../context/AuthContext';
import { cores } from '../../../theme';

export default function PerfilScreen() {
  const { usuario, sair } = useAuth();

  function confirmarSaida() {
    Alert.alert('Sair', 'Deseja encerrar sua sessão?', [
      { text: 'Cancelar', style: 'cancel' },
      // Ao limpar a sessão, o guarda do grupo (app) redireciona para o login
      { text: 'Sair', style: 'destructive', onPress: sair },
    ]);
  }

  return (
    <View style={styles.tela}>
      <View style={styles.cartao}>
        <Text style={styles.nome}>{usuario?.nome}</Text>
        <Text style={styles.linha}>✉️ {usuario?.email}</Text>
        <Text style={styles.linha}>🎓 {usuario?.tipo_vinculo === 'servidor' ? 'Servidor' : 'Aluno'}</Text>
        {usuario?.telefone ? <Text style={styles.linha}>📞 {usuario.telefone}</Text> : null}
      </View>

      <Botao titulo="Sair" variante="perigo" onPress={confirmarSaida} />
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, padding: 20, backgroundColor: cores.fundo },
  cartao: { backgroundColor: cores.branco, borderRadius: 10, padding: 20, marginBottom: 16, elevation: 2 },
  nome: { fontSize: 22, fontWeight: 'bold', color: cores.texto, marginBottom: 10 },
  linha: { fontSize: 16, color: cores.textoSuave, marginBottom: 6 },
});
