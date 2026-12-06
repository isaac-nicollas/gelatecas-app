// Arquivo: src/app/(app)/(tabs)/index.tsx
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Chip } from "../../../components/Chip";
import {
  Carregando,
  EstadoErro,
  EstadoVazio,
} from "../../../components/Estados";
import { Feedback } from "../../../components/Feedback";
import { LivroCard } from "../../../components/LivroCard";
import { useAuth } from "../../../context/AuthContext";
import { mensagemDeErro } from "../../../services/api";
import { cores } from "../../../theme";
import { Categoria, Livro, ROTULO_TIPO, Tipo } from "../../../types";

export default function InicioScreen() {
  const { apiFetch, usuario } = useAuth();

  const [livros, setLivros] = useState<Livro[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [buscaDigitada, setBuscaDigitada] = useState("");
  const [busca, setBusca] = useState("");
  const [categoriaId, setCategoriaId] = useState<number | null>(null);
  const [tipo, setTipo] = useState<Tipo | null>(null);

  const ultimaRequisicao = useRef(0);

  useEffect(() => {
    const temporizador = setTimeout(() => setBusca(buscaDigitada.trim()), 400);
    return () => clearTimeout(temporizador);
  }, [buscaDigitada]);

  useEffect(() => {
    let ativo = true;
    apiFetch<Categoria[]>("/categorias")
      .then((dados) => {
        if (ativo) setCategorias(dados);
      })
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, [apiFetch]);

  const carregar = useCallback(async () => {
    const numero = ++ultimaRequisicao.current;
    const partes: string[] = [];
    if (busca) partes.push(`busca=${encodeURIComponent(busca)}`);
    if (categoriaId) partes.push(`categoria_id=${categoriaId}`);
    if (tipo) partes.push(`tipo=${tipo}`);
    const consulta = partes.length ? `?${partes.join("&")}` : "";

    try {
      const dados = await apiFetch<Livro[]>(`/livros${consulta}`);
      if (numero !== ultimaRequisicao.current) return;
      setLivros(dados);
      setErro(null);
    } catch (e) {
      if (numero !== ultimaRequisicao.current) return;
      setErro(mensagemDeErro(e, "Erro ao carregar os livros."));
    } finally {
      if (numero === ultimaRequisicao.current) {
        setCarregando(false);
        setAtualizando(false);
      }
    }
  }, [apiFetch, busca, categoriaId, tipo]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  const primeiroNome = usuario?.nome?.split(" ")[0] ?? "Leitor";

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
      {/* Cabeçalho Verde IFMA */}
      <View style={styles.cabecalho}>
        <View style={styles.cabecalhoTopo}>
          <View>
            <Text style={styles.saudacao}>Olá, {primeiroNome}</Text>
            <Text style={styles.subSaudacao}>
              Gelatecas · IFMA Campus Timon
            </Text>
          </View>
          <View style={styles.iconeHeader}>
            <Ionicons name="library-outline" size={22} color={cores.branco} />
          </View>
        </View>

        <View style={styles.caixaBusca}>
          <Ionicons
            name="search"
            size={18}
            color={cores.textoSuave}
            style={{ marginRight: 8 }}
          />
          <TextInput
            style={styles.busca}
            placeholder="Buscar por título ou autor..."
            placeholderTextColor={cores.textoSuave}
            value={buscaDigitada}
            onChangeText={setBuscaDigitada}
            autoCorrect={false}
          />
          {buscaDigitada.length > 0 && (
            <TouchableOpacity onPress={() => setBuscaDigitada("")}>
              <Ionicons
                name="close-circle"
                size={18}
                color={cores.textoSuave}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filtros */}
      <View style={styles.filtros}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <Chip
            rotulo="Todas"
            ativo={categoriaId === null}
            onPress={() => setCategoriaId(null)}
          />
          {categorias.map((c) => (
            <Chip
              key={c.id}
              rotulo={c.nome}
              ativo={categoriaId === c.id}
              onPress={() => setCategoriaId(c.id)}
            />
          ))}
        </ScrollView>

        <View style={styles.linhaChips}>
          <Chip
            rotulo="Todos"
            ativo={tipo === null}
            onPress={() => setTipo(null)}
          />
          {(Object.keys(ROTULO_TIPO) as Tipo[]).map((t) => (
            <Chip
              key={t}
              rotulo={ROTULO_TIPO[t]}
              ativo={tipo === t}
              onPress={() => setTipo(t)}
            />
          ))}
        </View>
      </View>

      {erro && (
        <View style={styles.avisoErro}>
          <Feedback tipo="erro" mensagem={erro} />
        </View>
      )}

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
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <LivroCard
            livro={item}
            onPress={() =>
              router.push({
                pathname: "/livro/[id]",
                params: { id: String(item.id) },
              })
            }
          />
        )}
        ListEmptyComponent={
          <EstadoVazio mensagem="Nenhum livro disponível encontrado." />
        }
      />

      <TouchableOpacity
        activeOpacity={0.85}
        style={styles.fab}
        onPress={() => router.push("/livro/novo")}
      >
        <Ionicons name="add" size={30} color={cores.branco} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  cabecalho: {
    backgroundColor: cores.primaria,
    paddingTop: 52,
    paddingHorizontal: 18,
    paddingBottom: 18,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  cabecalhoTopo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  saudacao: { fontSize: 22, fontWeight: "800", color: cores.branco },
  subSaudacao: { fontSize: 13, color: cores.primariaClara, marginTop: 2 },
  iconeHeader: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.18)",
    justifyContent: "center",
    alignItems: "center",
  },
  caixaBusca: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: cores.branco,
    borderRadius: 12,
    paddingHorizontal: 12,
    elevation: 2,
  },
  busca: { flex: 1, paddingVertical: 11, fontSize: 15, color: cores.texto },
  filtros: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 2 },
  linhaChips: { flexDirection: "row" },
  avisoErro: { paddingHorizontal: 16 },
  lista: { padding: 16, paddingTop: 6, paddingBottom: 100 },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: cores.primaria,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: cores.primaria,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
});
