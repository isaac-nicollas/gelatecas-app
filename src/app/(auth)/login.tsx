// Arquivo: src/app/(auth)/login.tsx
// Tela de login (RF02).
import { Link } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Botao } from '../../components/Botao';
import { CampoTexto } from '../../components/CampoTexto';
import { Feedback } from '../../components/Feedback';
import { useAuth } from '../../context/AuthContext';
import { mensagemDeErro, request } from '../../services/api';
import { cores } from '../../theme';
import type { Usuario } from '../../types';
import { validarLogin } from '../../utils/validacao';

export default function LoginScreen() {
  const { entrar } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState<Record<string, string>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function fazerLogin() {
    setErroGeral(null);

    // 1) valida os campos no app
    const novosErros = validarLogin({ email, senha });
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    // 2) chama a API; ao salvar a sessão, o layout (auth) redireciona para o Início
    setEnviando(true);
    try {
      const dados = await request<{ token: string; usuario: Usuario }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), senha }),
      });
      await entrar(dados.token, dados.usuario);
    } catch (erro) {
      setErroGeral(mensagemDeErro(erro, 'Falha ao entrar.'));
      setEnviando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.tela} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
        <Text style={styles.logo}>📚 Gelatecas</Text>
        <Text style={styles.subtitulo}>Troque e doe livros no IFMA Campus Timon</Text>

        {erroGeral && <Feedback tipo="erro" mensagem={erroGeral} />}

        <CampoTexto
          rotulo="E-mail"
          value={email}
          onChangeText={setEmail}
          erro={erros.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <CampoTexto rotulo="Senha" value={senha} onChangeText={setSenha} erro={erros.senha} secureTextEntry />

        <Botao titulo="Entrar" onPress={fazerLogin} carregando={enviando} />

        <View style={styles.rodape}>
          <Text style={styles.rodapeTexto}>Não tem conta? </Text>
          <Link href="/cadastro" style={styles.link}>
            Cadastre-se
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  logo: { fontSize: 34, fontWeight: 'bold', textAlign: 'center', color: cores.primaria },
  subtitulo: { textAlign: 'center', color: cores.textoSuave, marginBottom: 28, marginTop: 4 },
  rodape: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  rodapeTexto: { color: cores.textoSuave },
  link: { color: cores.primaria, fontWeight: 'bold' },
});
