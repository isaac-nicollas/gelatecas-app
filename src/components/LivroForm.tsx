// Arquivo: src/components/LivroForm.tsx
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { mensagemDeErro } from "../services/api";
import { cores } from "../theme";
import {
  Categoria,
  Condicao,
  NovoLivro,
  ROTULO_CONDICAO,
  ROTULO_TIPO,
  Tipo,
} from "../types";
import { validarLivro } from "../utils/validacao";
import { Botao } from "./Botao";
import { CampoTexto } from "./CampoTexto";
import { Chip } from "./Chip";
import { Feedback } from "./Feedback";

const GELATECAS = [
  { nome: "Gelateca Azul", cor: "#2563eb" },
  { nome: "Gelateca Vermelha", cor: "#dc2626" },
  { nome: "Gelateca Branca", cor: "#94a3b8" },
] as const;

type Props = {
  categorias: Categoria[];
  textoBotao: string;
  valoresIniciais?: Partial<NovoLivro>;
  onSubmit: (dados: NovoLivro) => Promise<void>;
};

export function LivroForm({
  categorias,
  textoBotao,
  valoresIniciais,
  onSubmit,
}: Props) {
  const [titulo, setTitulo] = useState(valoresIniciais?.titulo ?? "");
  const [autor, setAutor] = useState(valoresIniciais?.autor ?? "");
  const [descricao, setDescricao] = useState(valoresIniciais?.descricao ?? "");
  const [categoriaId, setCategoriaId] = useState<number | null>(
    valoresIniciais?.categoria_id ?? null,
  );
  const [condicao, setCondicao] = useState<Condicao | "">(
    valoresIniciais?.condicao ?? "",
  );
  const [tipo, setTipo] = useState<Tipo | "">(valoresIniciais?.tipo ?? "");
  const [localRetirada, setLocalRetirada] = useState(
    valoresIniciais?.local_retirada ?? "",
  );

  const [erros, setErros] = useState<Record<string, string>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    setErroGeral(null);

    const novosErros = validarLivro({
      titulo,
      autor,
      descricao,
      categoriaId,
      condicao,
      tipo,
      localRetirada,
    });
    if (novosErros.localRetirada) {
      novosErros.localRetirada = "Selecione em qual Gelateca o livro está.";
    }
    setErros(novosErros);
    if (
      Object.keys(novosErros).length > 0 ||
      categoriaId === null ||
      !condicao ||
      !tipo
    )
      return;

    setEnviando(true);
    try {
      await onSubmit({
        titulo: titulo.trim(),
        autor: autor.trim(),
        descricao: descricao.trim(),
        categoria_id: categoriaId,
        condicao,
        tipo,
        local_retirada: localRetirada.trim(),
      });
    } catch (erro) {
      setErroGeral(mensagemDeErro(erro, "Não foi possível salvar o livro."));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
      >
        {erroGeral && <Feedback tipo="erro" mensagem={erroGeral} />}

        <CampoTexto
          rotulo="Título"
          value={titulo}
          onChangeText={setTitulo}
          erro={erros.titulo}
          placeholder="Ex.: Introdução à Programação"
        />
        <CampoTexto
          rotulo="Autor"
          value={autor}
          onChangeText={setAutor}
          erro={erros.autor}
          placeholder="Ex.: Fulano de Tal"
        />

        <Text style={styles.rotulo}>Categoria</Text>
        <View style={styles.linha}>
          {categorias.map((c) => (
            <Chip
              key={c.id}
              rotulo={c.nome}
              ativo={categoriaId === c.id}
              onPress={() => setCategoriaId(c.id)}
            />
          ))}
        </View>
        {erros.categoria ? (
          <Text style={styles.erro}>{erros.categoria}</Text>
        ) : null}

        <Text style={styles.rotulo}>Tipo</Text>
        <View style={styles.linha}>
          {(Object.keys(ROTULO_TIPO) as Tipo[]).map((t) => (
            <Chip
              key={t}
              rotulo={ROTULO_TIPO[t]}
              ativo={tipo === t}
              onPress={() => setTipo(t)}
            />
          ))}
        </View>
        {erros.tipo ? <Text style={styles.erro}>{erros.tipo}</Text> : null}

        <Text style={styles.rotulo}>Condição do livro</Text>
        <View style={styles.linha}>
          {(Object.keys(ROTULO_CONDICAO) as Condicao[]).map((c) => (
            <Chip
              key={c}
              rotulo={ROTULO_CONDICAO[c]}
              ativo={condicao === c}
              onPress={() => setCondicao(c)}
            />
          ))}
        </View>
        {erros.condicao ? (
          <Text style={styles.erro}>{erros.condicao}</Text>
        ) : null}

        <Text style={styles.rotulo}>Gelateca (Local de retirada)</Text>
        <View style={styles.linha}>
          {GELATECAS.map((g) => {
            const ativo = localRetirada === g.nome;
            return (
              <TouchableOpacity
                key={g.nome}
                style={[styles.chipGelateca, ativo && styles.chipGelatecaAtivo]}
                onPress={() => setLocalRetirada(g.nome)}
              >
                <View style={[styles.bolinha, { backgroundColor: g.cor }]} />
                <Text
                  style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}
                >
                  {g.nome}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {erros.localRetirada ? (
          <Text style={styles.erro}>{erros.localRetirada}</Text>
        ) : null}

        <CampoTexto
          rotulo="Descrição (opcional)"
          value={descricao}
          onChangeText={setDescricao}
          erro={erros.descricao}
          placeholder="Estado do livro, anotações, edição..."
          multiline
          numberOfLines={4}
          style={{ minHeight: 90, textAlignVertical: "top" }}
        />

        <Botao titulo={textoBotao} onPress={enviar} carregando={enviando} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  conteudo: { padding: 20, paddingBottom: 40 },
  rotulo: {
    fontSize: 13,
    fontWeight: "700",
    color: cores.texto,
    marginBottom: 6,
  },
  linha: { flexDirection: "row", flexWrap: "wrap", marginBottom: 6 },
  erro: {
    color: cores.erro,
    fontSize: 12,
    marginBottom: 10,
    fontWeight: "500",
  },
  chipGelateca: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.branco,
    marginRight: 8,
    marginBottom: 8,
  },
  chipGelatecaAtivo: {
    backgroundColor: cores.primaria,
    borderColor: cores.primaria,
  },
  bolinha: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 7,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.15)",
  },
  chipTexto: { color: cores.texto, fontSize: 14 },
  chipTextoAtivo: { color: cores.branco, fontWeight: "600" },
});
