// Arquivo: src/app/(auth)/cadastro.tsx
import { Ionicons } from "@expo/vector-icons";
import { Link, router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Botao } from "../../components/Botao";
import { CampoTexto } from "../../components/CampoTexto";
import { Chip } from "../../components/Chip";
import { Feedback } from "../../components/Feedback";
import { mensagemDeErro, request } from "../../services/api";
import { cores } from "../../theme";
import type { Vinculo } from "../../types";
import { validarCadastro } from "../../utils/validacao";

export default function CadastroScreen() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [vinculo, setVinculo] = useState<Vinculo | "">("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erros, setErros] = useState<Record<string, string>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function cadastrar() {
    setErroGeral(null);

    const novosErros = validarCadastro({
      nome,
      email,
      telefone,
      vinculo,
      senha,
      confirmarSenha,
    });
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0 || !vinculo) return;

    setEnviando(true);
    try {
      await request("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          nome: nome.trim(),
          email: email.trim(),
          senha,
          tipo_vinculo: vinculo,
          telefone: telefone.trim(),
        }),
      });
      Alert.alert(
        "Conta criada!",
        "Agora faça o login com seu e-mail e senha.",
        [{ text: "OK", onPress: () => router.replace("/login") }],
      );
    } catch (erro) {
      setErroGeral(mensagemDeErro(erro, "Não foi possível criar a conta."));
    } finally {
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
            <Ionicons name="person-add" size={30} color={cores.branco} />
          </View>
          <Text style={styles.titulo}>Criar conta</Text>
          <Text style={styles.subtitulo}>
            Participe da rede de leitura do IFMA Campus Timon
          </Text>
        </View>

        <View style={styles.cartao}>
          {erroGeral && <Feedback tipo="erro" mensagem={erroGeral} />}

          <CampoTexto
            rotulo="Nome completo"
            icone="person-outline"
            placeholder="Ex.: Maria Souza"
            value={nome}
            onChangeText={setNome}
            erro={erros.nome}
          />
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
            rotulo="Telefone (opcional)"
            icone="call-outline"
            value={telefone}
            onChangeText={setTelefone}
            erro={erros.telefone}
            keyboardType="phone-pad"
            placeholder="(99) 99999-9999"
          />

          <Text style={styles.rotulo}>Vínculo com o campus</Text>
          <View style={styles.linha}>
            <Chip
              rotulo="Aluno"
              ativo={vinculo === "aluno"}
              onPress={() => setVinculo("aluno")}
            />
            <Chip
              rotulo="Servidor"
              ativo={vinculo === "servidor"}
              onPress={() => setVinculo("servidor")}
            />
          </View>
          {erros.vinculo ? (
            <Text style={styles.erro}>{erros.vinculo}</Text>
          ) : null}

          <CampoTexto
            rotulo="Senha (mínimo 6 caracteres)"
            icone="lock-closed-outline"
            placeholder="Crie uma senha"
            value={senha}
            onChangeText={setSenha}
            erro={erros.senha}
            secureTextEntry
          />
          <CampoTexto
            rotulo="Confirmar senha"
            icone="shield-checkmark-outline"
            placeholder="Repita a senha"
            value={confirmarSenha}
            onChangeText={setConfirmarSenha}
            erro={erros.confirmarSenha}
            secureTextEntry
          />

          <Botao
            titulo="Cadastrar"
            icone="checkmark-circle-outline"
            onPress={cadastrar}
            carregando={enviando}
          />
        </View>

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
  conteudo: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    paddingTop: 48,
    paddingBottom: 32,
  },
  topo: { alignItems: "center", marginBottom: 20 },
  emblema: {
    width: 62,
    height: 62,
    borderRadius: 18,
    backgroundColor: cores.primaria,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    elevation: 3,
    shadowColor: cores.primaria,
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  titulo: { fontSize: 26, fontWeight: "800", color: cores.texto },
  subtitulo: {
    fontSize: 13,
    color: cores.textoSuave,
    marginTop: 3,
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
  rotulo: {
    fontSize: 13,
    fontWeight: "700",
    color: cores.texto,
    marginBottom: 6,
  },
  linha: { flexDirection: "row", marginBottom: 6 },
  erro: {
    color: cores.erro,
    fontSize: 12,
    marginBottom: 10,
    fontWeight: "500",
  },
  rodape: { flexDirection: "row", justifyContent: "center", marginTop: 22 },
  rodapeTexto: { color: cores.textoSuave, fontSize: 14 },
  link: { color: cores.primaria, fontWeight: "700", fontSize: 14 },
});
