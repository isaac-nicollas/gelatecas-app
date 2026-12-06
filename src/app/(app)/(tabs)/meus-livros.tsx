// Arquivo: src/app/(app)/(tabs)/meus-livros.tsx
// Tela "Meus livros": lista todos os livros do usuário, inclusive os indisponíveis (RF11).
// Na Fase 4 serão adicionadas as ações de editar, excluir e marcar como doado.
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Carregando, EstadoErro, EstadoVazio } from '../../../components/Estados';
import { LivroCard } from '../../../components/LivroCard';
import { useAuth } from '../../../context/AuthContext';
import { mensagemDeErro } from '../../../services/api';
import { cores } from '../../../theme';
import type { Livro } from '../../../types';

export default function MeusLivrosScreen() {
  const { apiFetch } = useAuth();
  const [livros, setLivros] = useState<Livro[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      setLivros(await apiFetch<Livro[]>('/meus-livros'));
      setErro(null);
    } catch (e) {
      setErro(mensagemDeErro(e, 'Erro ao carregar seus livros.'));
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, [apiFetch]);

  // Recarrega sempre que a tela ganha foco
  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  if (carregando) return <Carregando />;
  if (erro && livros.length === 0) {
    return (
      <EstadoErro
        mensagem={erro}
        aoTentarNovamente={() => {
          setErro(null);
          setCarregando(true);
          carregar();
        }}
      />
    );
  }

  return (
    <View style={styles.tela}>
      <FlatList
        data={livros}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.lista}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={() => {
              setAtualizando(true);
              carregar();
            }}
          />
        }
        renderItem={({ item }) => (
          <LivroCard
            livro={item}
            mostrarStatus
            onPress={() => router.push({ pathname: '/livro/[id]', params: { id: String(item.id) } })}
          />
        )}
        ListEmptyComponent={<EstadoVazio mensagem="Você ainda não cadastrou livros. Toque em + para começar." />}
      />

      <TouchableOpacity style={styles.fab} onPress={() => router.push('/livro/novo')}>
        <Text style={styles.fabTexto}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  lista: { padding: 16, paddingBottom: 100 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: cores.primaria,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  fabTexto: { color: cores.branco, fontSize: 30, lineHeight: 34 },
});
