import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { supabase } from "./supabase";
import { useTema } from "./tema";

WebBrowser.maybeCompleteAuthSession();

export default function Login() {
  const { cores } = useTema();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");

  async function loginGoogle() {
    setLoading(true);
    setErro("");
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: "http://localhost:8082",
        },
      });
      if (error) setErro(error.message);
    } catch (e) {
      setErro("Erro ao conectar com Google");
    }
    setLoading(false);
  }

  return (
    <View style={[s.container, { backgroundColor: cores.bg }]}>
      <View style={s.topo}>
        <Text style={s.emoji}>💰</Text>
        <Text style={[s.titulo, { color: cores.texto }]}>FinanceAI</Text>
        <Text style={[s.subtitulo, { color: cores.textoSub }]}>
          Seu assistente financeiro com IA
        </Text>
      </View>

      <View style={s.meio}>
        <View style={[s.card, { backgroundColor: cores.card, borderColor: cores.borda }]}>
          <Text style={[s.cardTitulo, { color: cores.texto }]}>Bem-vindo! 👋</Text>
          <Text style={[s.cardSub, { color: cores.textoSub }]}>
            Entre com sua conta Google para acessar todas as funcionalidades
          </Text>

          {erro ? (
            <Text style={s.erro}>{erro}</Text>
          ) : null}

          <TouchableOpacity
            style={s.btnGoogle}
            onPress={loginGoogle}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={s.btnGoogleIcon}>G</Text>
                <Text style={s.btnGoogleTexto}>Entrar com Google</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.btnSkip, { borderColor: cores.borda }]}
            onPress={() => router.push("/")}
          >
            <Text style={[s.btnSkipTexto, { color: cores.textoSub }]}>
              Continuar sem conta
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={s.rodape}>
        <Text style={[s.rodapeTexto, { color: cores.textoSub }]}>
          🔒 Seus dados são privados e seguros
        </Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  topo: { flex: 1, alignItems: "center", justifyContent: "center" },
  emoji: { fontSize: 72 },
  titulo: { fontSize: 36, fontWeight: "bold", marginTop: 16 },
  subtitulo: { fontSize: 16, marginTop: 8, textAlign: "center", paddingHorizontal: 32 },
  meio: { paddingHorizontal: 24 },
  card: { borderRadius: 20, padding: 24, borderWidth: 1 },
  cardTitulo: { fontSize: 22, fontWeight: "bold", marginBottom: 8 },
  cardSub: { fontSize: 14, lineHeight: 20, marginBottom: 24 },
  erro: { color: "#ff4444", fontSize: 13, marginBottom: 12 },
  btnGoogle: {
    backgroundColor: "#4285F4",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginBottom: 12,
  },
  btnGoogleIcon: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    backgroundColor: "#fff",
    color: "#4285F4",
    width: 24,
    height: 24,
    borderRadius: 12,
    textAlign: "center",
    lineHeight: 24,
  },
  btnGoogleTexto: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  btnSkip: { borderRadius: 12, padding: 14, alignItems: "center", borderWidth: 1 },
  btnSkipTexto: { fontSize: 14 },
  rodape: { padding: 24, alignItems: "center" },
  rodapeTexto: { fontSize: 12 },
});