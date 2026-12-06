// Arquivo: src/app/(auth)/login.tsx
import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Botao } from "../../components/Botao";
import { CampoTexto } from "../../components/CampoTexto";
import { Feedback } from "../../components/Feedback";
import { useAuth } from "../../context/AuthContext";
import { mensagemDeErro, request } from "../../services/api";
import { cores } from "../../theme";
import type { Usuario } from "../../types";
import { validarLogin } from "../../utils/validacao";

export default function LoginScreen() {
  const { entrar } = useAuth();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function fazerLogin() {
    setErroGeral(null);
    const novosErros = validarLogin({ email, senha });
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) return;

    setEnviando(true);
    try {
      const dados = await request<{ token: string; usuario: Usuario }>(
        "/auth/login",
        {
          method: "POST",
          body: JSON.stringify({ email: email.trim(), senha }),
        },
      );
      await entrar(dados.token, dados.usuario);
    } catch (erro) {
      setErroGeral(mensagemDeErro(erro, "Falha ao entrar."));
      setEnviando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.tela}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topo}>
          <View style={styles.emblema}>
            <Ionicons name="library" size={38} color={cores.branco} />
          </View>
          <Text style={styles.logo}>Gelatecas</Text>
          <Text style={styles.subtitulo}>
            Troque e doe livros no IFMA Campus Timon
          </Text>
        </View>

        <View style={styles.cartao}>
          <Text style={styles.tituloCartao}>Acesse sua conta</Text>

          {erroGeral && <Feedback tipo="erro" mensagem={erroGeral} />}

          <CampoTexto
            rotulo="E-mail"
            icone="mail-outline"
            placeholder="seu.nome@ifma.edu.br"
            value={email}
            onChangeText={setEmail}
            erro={erros.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <CampoTexto
            rotulo="Senha"
            icone="lock-closed-outline"
            placeholder="Digite sua senha"
            value={senha}
            onChangeText={setSenha}
            erro={erros.senha}
            secureTextEntry
          />

          <Botao
            titulo="Entrar"
            icone="log-in-outline"
            onPress={fazerLogin}
            carregando={enviando}
          />
        </View>

        <View style={styles.rodape}>
          <Text style={styles.rodapeTexto}>Ainda não tem conta? </Text>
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
  conteudo: { flexGrow: 1, justifyContent: "center", padding: 24 },
  topo: { alignItems: "center", marginBottom: 24 },
  emblema: {
    width: 74,
    height: 74,
    borderRadius: 22,
    backgroundColor: cores.primaria,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    elevation: 4,
    shadowColor: cores.primaria,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  logo: { fontSize: 30, fontWeight: "800", color: cores.texto },
  subtitulo: {
    fontSize: 14,
    color: cores.textoSuave,
    marginTop: 4,
    textAlign: "center",
  },
  cartao: {
    backgroundColor: cores.branco,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: cores.borda,
    elevation: 3,
    shadowColor: "#0f172a",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  tituloCartao: {
    fontSize: 18,
    fontWeight: "700",
    color: cores.texto,
    marginBottom: 16,
  },
  rodape: { flexDirection: "row", justifyContent: "center", marginTop: 24 },
  rodapeTexto: { color: cores.textoSuave, fontSize: 14 },
  link: { color: cores.primaria, fontWeight: "700", fontSize: 14 },
});
