// Arquivo: src/app/(app)/(tabs)/index.tsx
// Tela Início: lista de livros disponíveis, com busca e filtros (RF05, RF06 e RF07).
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Chip } from '../../../components/Chip';
import { Carregando, EstadoErro, EstadoVazio } from '../../../components/Estados';
import { Feedback } from '../../../components/Feedback';
import { LivroCard } from '../../../components/LivroCard';
import { useAuth } from '../../../context/AuthContext';
import { mensagemDeErro } from '../../../services/api';
import { cores } from '../../../theme';
import { Categoria, Livro, ROTULO_TIPO, Tipo } from '../../../types';

export default function InicioScreen() {
  const { apiFetch } = useAuth();

  // dados da lista e estados da tela
  const [livros, setLivros] = useState<Livro[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  // busca e filtros
  const [buscaDigitada, setBuscaDigitada] = useState('');
  const [busca, setBusca] = useState('');
  const [categoriaId, setCategoriaId] = useState<number | null>(null);
  const [tipo, setTipo] = useState<Tipo | null>(null);

  // Evita que uma resposta antiga sobrescreva uma mais nova quando os filtros mudam rápido
  const ultimaRequisicao = useRef(0);

  // Espera 400 ms depois da última tecla antes de buscar na API (não chama a cada letra)
  useEffect(() => {
    const temporizador = setTimeout(() => setBusca(buscaDigitada.trim()), 400);
    return () => clearTimeout(temporizador);
  }, [buscaDigitada]);

  // Carrega as categorias uma vez (usadas nos filtros)
  useEffect(() => {
    let ativo = true;
    apiFetch<Categoria[]>('/categorias')
      .then((dados) => {
        if (ativo) setCategorias(dados);
      })
      .catch(() => {
        // sem categorias os filtros não aparecem, mas a lista continua funcionando
      });
    return () => {
      ativo = false;
    };
  }, [apiFetch]);

  // Busca os livros na API conforme a busca e os filtros escolhidos
  const carregar = useCallback(async () => {
    const numero = ++ultimaRequisicao.current;

    const partes: string[] = [];
    if (busca) partes.push(`busca=${encodeURIComponent(busca)}`);
    if (categoriaId) partes.push(`categoria_id=${categoriaId}`);
    if (tipo) partes.push(`tipo=${tipo}`);
    const consulta = partes.length ? `?${partes.join('&')}` : '';

    try {
      const dados = await apiFetch<Livro[]>(`/livros${consulta}`);
      if (numero !== ultimaRequisicao.current) return; // resposta antiga: ignora
      setLivros(dados);
      setErro(null);
    } catch (e) {
      if (numero !== ultimaRequisicao.current) return;
      setErro(mensagemDeErro(e, 'Erro ao carregar os livros.'));
    } finally {
      if (numero === ultimaRequisicao.current) {
        setCarregando(false);
        setAtualizando(false);
      }
    }
  }, [apiFetch, busca, categoriaId, tipo]);

  // Recarrega sempre que a tela ganha foco (ex.: ao voltar do cadastro de um livro) ou os filtros mudam
  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  function tentarNovamente() {
    setErro(null);
    setCarregando(true);
    carregar();
  }

  function atualizar() {
    setAtualizando(true);
    carregar();
  }

  if (carregando) return <Carregando />;
  if (erro && livros.length === 0) return <EstadoErro mensagem={erro} aoTentarNovamente={tentarNovamente} />;

  return (
    <View style={styles.tela}>
      {/* Busca e filtros */}
      <View style={styles.filtros}>
        <TextInput
          style={styles.busca}
          placeholder="Buscar por título ou autor"
          placeholderTextColor={cores.textoSuave}
          value={buscaDigitada}
          onChangeText={setBuscaDigitada}
          autoCorrect={false}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <Chip rotulo="Todas" ativo={categoriaId === null} onPress={() => setCategoriaId(null)} />
          {categorias.map((c) => (
            <Chip key={c.id} rotulo={c.nome} ativo={categoriaId === c.id} onPress={() => setCategoriaId(c.id)} />
          ))}
        </ScrollView>

        <View style={styles.linhaChips}>
          <Chip rotulo="Todos" ativo={tipo === null} onPress={() => setTipo(null)} />
          {(Object.keys(ROTULO_TIPO) as Tipo[]).map((t) => (
            <Chip key={t} rotulo={ROTULO_TIPO[t]} ativo={tipo === t} onPress={() => setTipo(t)} />
          ))}
        </View>
      </View>

      {erro && (
        <View style={styles.avisoErro}>
          <Feedback tipo="erro" mensagem={erro} />
        </View>
      )}

      {/* Lista de livros */}
      <FlatList
        data={livros}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.lista}
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={atualizar} />}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <LivroCard
            livro={item}
            onPress={() => router.push({ pathname: '/livro/[id]', params: { id: String(item.id) } })}
          />
        )}
        ListEmptyComponent={<EstadoVazio mensagem="Nenhum livro encontrado." />}
      />

      {/* Botão flutuante para cadastrar um livro */}
      <TouchableOpacity style={styles.fab} onPress={() => router.push('/livro/novo')}>
        <Text style={styles.fabTexto}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  filtros: { padding: 16, paddingBottom: 4 },
  busca: {
    backgroundColor: cores.branco,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: cores.texto,
    marginBottom: 10,
  },
  linhaChips: { flexDirection: 'row' },
  avisoErro: { paddingHorizontal: 16 },
  lista: { padding: 16, paddingTop: 8, paddingBottom: 100 },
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
