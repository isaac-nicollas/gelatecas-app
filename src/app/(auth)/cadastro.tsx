// Arquivo: src/app/(auth)/cadastro.tsx
// Tela de cadastro de usuário (RF01).
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Botao } from '../../components/Botao';
import { CampoTexto } from '../../components/CampoTexto';
import { Chip } from '../../components/Chip';
import { Feedback } from '../../components/Feedback';
import { mensagemDeErro, request } from '../../services/api';
import { cores } from '../../theme';
import type { Vinculo } from '../../types';
import { validarCadastro } from '../../utils/validacao';

export default function CadastroScreen() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [vinculo, setVinculo] = useState<Vinculo | ''>('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [erros, setErros] = useState<Record<string, string>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function cadastrar() {
    setErroGeral(null);

    const novosErros = validarCadastro({ nome, email, telefone, vinculo, senha, confirmarSenha });
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0 || !vinculo) return;

    setEnviando(true);
    try {
      await request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          nome: nome.trim(),
          email: email.trim(),
          senha,
          tipo_vinculo: vinculo,
          telefone: telefone.trim(),
        }),
      });
      Alert.alert('Conta criada!', 'Agora faça o login com seu e-mail e senha.', [
        { text: 'OK', onPress: () => router.replace('/login') },
      ]);
    } catch (erro) {
      setErroGeral(mensagemDeErro(erro, 'Não foi possível criar a conta.'));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.tela} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
        <Text style={styles.titulo}>Criar conta</Text>

        {erroGeral && <Feedback tipo="erro" mensagem={erroGeral} />}

        <CampoTexto rotulo="Nome completo" value={nome} onChangeText={setNome} erro={erros.nome} />
        <CampoTexto
          rotulo="E-mail"
          value={email}
          onChangeText={setEmail}
          erro={erros.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <CampoTexto
          rotulo="Telefone (opcional)"
          value={telefone}
          onChangeText={setTelefone}
          erro={erros.telefone}
          keyboardType="phone-pad"
          placeholder="(99) 99999-9999"
        />

        <Text style={styles.rotulo}>Vínculo com o campus</Text>
        <View style={styles.linha}>
          <Chip rotulo="Aluno" ativo={vinculo === 'aluno'} onPress={() => setVinculo('aluno')} />
          <Chip rotulo="Servidor" ativo={vinculo === 'servidor'} onPress={() => setVinculo('servidor')} />
        </View>
        {erros.vinculo ? <Text style={styles.erro}>{erros.vinculo}</Text> : null}

        <CampoTexto rotulo="Senha (mínimo 6 caracteres)" value={senha} onChangeText={setSenha} erro={erros.senha} secureTextEntry />
        <CampoTexto
          rotulo="Confirmar senha"
          value={confirmarSenha}
          onChangeText={setConfirmarSenha}
          erro={erros.confirmarSenha}
          secureTextEntry
        />

        <Botao titulo="Cadastrar" onPress={cadastrar} carregando={enviando} />

        <View style={styles.rodape}>
          <Text style={styles.rodapeTexto}>Já tem conta? </Text>
          <Link href="/login" style={styles.link}>
            Entrar
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 24, paddingTop: 56 },
  titulo: { fontSize: 28, fontWeight: 'bold', color: cores.texto, marginBottom: 20 },
  rotulo: { fontSize: 14, fontWeight: '600', color: cores.texto, marginBottom: 6 },
  linha: { flexDirection: 'row', marginBottom: 6 },
  erro: { color: cores.erro, fontSize: 13, marginBottom: 10 },
  rodape: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  rodapeTexto: { color: cores.textoSuave },
  link: { color: cores.primaria, fontWeight: 'bold' },
});
