// Arquivo: src/components/LivroCard.tsx
// Cartão de um livro na lista (usado em "Início" e "Meus livros").
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { cores } from '../theme';
import { Livro, ROTULO_CONDICAO, ROTULO_TIPO } from '../types';

type Props = {
  livro: Livro;
  onPress: () => void;
  mostrarStatus?: boolean; // em "Meus livros" mostra se está disponível ou não
};

export function LivroCard({ livro, onPress, mostrarStatus = false }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Text style={styles.titulo}>{livro.titulo}</Text>
      <Text style={styles.autor}>
        {livro.autor} · {livro.categoria.nome}
      </Text>

      <View style={styles.selos}>
        <Text style={[styles.selo, livro.tipo === 'doacao' ? styles.seloDoacao : styles.seloTroca]}>
          {ROTULO_TIPO[livro.tipo]}
        </Text>
        <Text style={[styles.selo, styles.seloNeutro]}>{ROTULO_CONDICAO[livro.condicao]}</Text>
        {mostrarStatus && (
          <Text style={[styles.selo, livro.status === 'disponivel' ? styles.seloDoacao : styles.seloIndisponivel]}>
            {livro.status === 'disponivel' ? 'Disponível' : 'Indisponível'}
          </Text>
        )}
      </View>

      <Text style={styles.info}>📍 Retirada: {livro.local_retirada}</Text>
      <Text style={styles.info}>👤 {livro.dono.nome}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: cores.branco,
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  titulo: { fontSize: 17, fontWeight: 'bold', color: cores.texto },
  autor: { fontSize: 14, color: cores.textoSuave, marginTop: 2, marginBottom: 8 },
  selos: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  selo: { fontSize: 12, fontWeight: '600', paddingVertical: 3, paddingHorizontal: 8, borderRadius: 10, marginRight: 6, overflow: 'hidden' },
  seloDoacao: { backgroundColor: cores.sucessoFundo, color: cores.sucesso },
  seloTroca: { backgroundColor: '#dbeafe', color: '#1e40af' },
  seloNeutro: { backgroundColor: '#e5e7eb', color: cores.texto },
  seloIndisponivel: { backgroundColor: cores.erroFundo, color: cores.erro },
  info: { fontSize: 13, color: cores.textoSuave, marginTop: 2 },
});
