// Arquivo: src/components/LivroForm.tsx
// Formulário de livro. Será reutilizado no cadastro e (na Fase 4) na edição.
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { cores } from '../theme';
import { Categoria, Condicao, NovoLivro, ROTULO_CONDICAO, ROTULO_TIPO, Tipo } from '../types';
import { mensagemDeErro } from '../services/api';
import { validarLivro } from '../utils/validacao';
import { Botao } from './Botao';
import { CampoTexto } from './CampoTexto';
import { Chip } from './Chip';
import { Feedback } from './Feedback';

type Props = {
  categorias: Categoria[];
  textoBotao: string;
  valoresIniciais?: Partial<NovoLivro>; // usado na edição para preencher os campos
  onSubmit: (dados: NovoLivro) => Promise<void>;
};

export function LivroForm({ categorias, textoBotao, valoresIniciais, onSubmit }: Props) {
  const [titulo, setTitulo] = useState(valoresIniciais?.titulo ?? '');
  const [autor, setAutor] = useState(valoresIniciais?.autor ?? '');
  const [descricao, setDescricao] = useState(valoresIniciais?.descricao ?? '');
  const [categoriaId, setCategoriaId] = useState<number | null>(valoresIniciais?.categoria_id ?? null);
  const [condicao, setCondicao] = useState<Condicao | ''>(valoresIniciais?.condicao ?? '');
  const [tipo, setTipo] = useState<Tipo | ''>(valoresIniciais?.tipo ?? '');
  const [localRetirada, setLocalRetirada] = useState(valoresIniciais?.local_retirada ?? '');

  const [erros, setErros] = useState<Record<string, string>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    setErroGeral(null);

    // 1) valida no app antes de chamar a API
    const novosErros = validarLivro({ titulo, autor, descricao, categoriaId, condicao, tipo, localRetirada });
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0 || categoriaId === null || !condicao || !tipo) return;

    // 2) envia; se a API recusar, mostra o erro sem apagar o que foi digitado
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
      setErroGeral(mensagemDeErro(erro, 'Não foi possível salvar o livro.'));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
        {erroGeral && <Feedback tipo="erro" mensagem={erroGeral} />}

        <CampoTexto rotulo="Título" value={titulo} onChangeText={setTitulo} erro={erros.titulo} placeholder="Ex.: Introdução à Programação" />
        <CampoTexto rotulo="Autor" value={autor} onChangeText={setAutor} erro={erros.autor} placeholder="Ex.: Fulano de Tal" />

        <Text style={styles.rotulo}>Categoria</Text>
        <View style={styles.linha}>
          {categorias.map((c) => (
            <Chip key={c.id} rotulo={c.nome} ativo={categoriaId === c.id} onPress={() => setCategoriaId(c.id)} />
          ))}
        </View>
        {erros.categoria ? <Text style={styles.erro}>{erros.categoria}</Text> : null}

        <Text style={styles.rotulo}>Tipo</Text>
        <View style={styles.linha}>
          {(Object.keys(ROTULO_TIPO) as Tipo[]).map((t) => (
            <Chip key={t} rotulo={ROTULO_TIPO[t]} ativo={tipo === t} onPress={() => setTipo(t)} />
          ))}
        </View>
        {erros.tipo ? <Text style={styles.erro}>{erros.tipo}</Text> : null}

        <Text style={styles.rotulo}>Condição do livro</Text>
        <View style={styles.linha}>
          {(Object.keys(ROTULO_CONDICAO) as Condicao[]).map((c) => (
            <Chip key={c} rotulo={ROTULO_CONDICAO[c]} ativo={condicao === c} onPress={() => setCondicao(c)} />
          ))}
        </View>
        {erros.condicao ? <Text style={styles.erro}>{erros.condicao}</Text> : null}

        <CampoTexto
          rotulo="Local de retirada"
          value={localRetirada}
          onChangeText={setLocalRetirada}
          erro={erros.localRetirada}
          placeholder="Ex.: Biblioteca do campus"
        />

        <CampoTexto
          rotulo="Descrição (opcional)"
          value={descricao}
          onChangeText={setDescricao}
          erro={erros.descricao}
          placeholder="Estado do livro, anotações, edição..."
          multiline
          numberOfLines={4}
          style={{ minHeight: 90, textAlignVertical: 'top' }}
        />

        <Botao titulo={textoBotao} onPress={enviar} carregando={enviando} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  conteudo: { padding: 20, paddingBottom: 40 },
  rotulo: { fontSize: 14, fontWeight: '600', color: cores.texto, marginBottom: 6 },
  linha: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 },
  erro: { color: cores.erro, fontSize: 13, marginBottom: 10 },
});
