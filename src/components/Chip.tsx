// Arquivo: src/components/Chip.tsx
// "Pílula" selecionável, usada nos filtros da lista e nas opções do formulário.
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { cores } from '../theme';

type Props = {
  rotulo: string;
  ativo: boolean;
  onPress: () => void;
};

export function Chip({ rotulo, ativo, onPress }: Props) {
  return (
    <TouchableOpacity style={[styles.chip, ativo && styles.chipAtivo]} onPress={onPress}>
      <Text style={[styles.texto, ativo && styles.textoAtivo]}>{rotulo}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.branco,
    marginRight: 8,
    marginBottom: 8,
  },
  chipAtivo: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  texto: { color: cores.texto, fontSize: 14 },
  textoAtivo: { color: cores.branco, fontWeight: '600' },
});
