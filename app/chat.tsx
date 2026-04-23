import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

type Mensagem = { role: "user" | "assistant"; content: string };

const SYSTEM_PROMPT = `Você é um assistente financeiro pessoal brasileiro, especialista em dívidas e finanças pessoais. 
Responda sempre em português, de forma clara, empática e prática. 
Dê conselhos concretos sobre como quitar dívidas, economizar e organizar as finanças.
Seja direto e use exemplos em reais (R$). Máximo 3 parágrafos por resposta.`;

const API_KEY = process.env.EXPO_PUBLIC_CLAUDE_KEY || "";

export default function Chat() {
  const [mensagens, setMensagens] = useState<Mensagem[]>([
    { role: "assistant", content: "Olá! Sou sua IA financeira 👋 Pode me perguntar qualquer coisa sobre suas dívidas, como economizar ou organizar seu dinheiro. Como posso te ajudar hoje?" }
  ]);
  const [input, setInput] = useState("");
  const [carregando, setCarregando] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  async function enviar() {
    if (!input.trim() || carregando) return;
    const novaMensagem: Mensagem = { role: "user", content: input };
    const novaLista = [...mensagens, novaMensagem];
    setMensagens(novaLista);
    setInput("");
    setCarregando(true);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-haiku-4-5-20251001",
          max_tokens: 1024,
          system: SYSTEM_PROMPT,
          messages: novaLista.map(m => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await response.json();
      const resposta = data.content?.[0]?.text || "Desculpe, não consegui responder agora.";
      setMensagens([...novaLista, { role: "assistant", content: resposta }]);
    } catch {
      setMensagens([...novaLista, { role: "assistant", content: "Erro ao conectar com a IA. Tente novamente." }]);
    } finally {
      setCarregando(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Text style={styles.titulo}>IA Financeira</Text>
      <Text style={styles.subtitulo}>Tire suas dúvidas sobre dinheiro</Text>

      <ScrollView ref={scrollRef} style={styles.chat} contentContainerStyle={{ paddingBottom: 16 }}>
        {mensagens.map((m, i) => (
          <View key={i} style={[styles.balao, m.role === "user" ? styles.balaoUser : styles.balaoIA]}>
            {m.role === "assistant" && <Text style={styles.balaoEmoji}>🤖</Text>}
            <Text style={[styles.balaoTexto, m.role === "user" ? styles.balaoTextoUser : styles.balaoTextoIA]}>
              {m.content}
            </Text>
          </View>
        ))}
        {carregando && (
          <View style={[styles.balao, styles.balaoIA]}>
            <Text style={styles.balaoEmoji}>🤖</Text>
            <Text style={styles.balaoTextoIA}>Pensando...</Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.inputArea}>
        <TextInput
          style={styles.input}
          placeholder="Pergunte algo sobre suas finanças..."
          placeholderTextColor="#555577"
          value={input}
          onChangeText={setInput}
          onSubmitEditing={enviar}
          multiline
        />
        <TouchableOpacity style={styles.botaoEnviar} onPress={enviar}>
          <Text style={styles.botaoEnviarTexto}>↑</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f0f1a", padding: 24, paddingBottom: 0 },
  titulo: { fontSize: 28, fontWeight: "bold", color: "#ffffff", marginTop: 60 },
  subtitulo: { fontSize: 14, color: "#8888aa", marginTop: 4, marginBottom: 16 },
  chat: { flex: 1 },
  balao: { flexDirection: "row", gap: 8, marginBottom: 12, alignItems: "flex-start" },
  balaoUser: { justifyContent: "flex-end" },
  balaoIA: { justifyContent: "flex-start" },
  balaoEmoji: { fontSize: 20, marginTop: 2 },
  balaoTexto: { maxWidth: "80%", borderRadius: 16, padding: 14, fontSize: 14, lineHeight: 22 },
  balaoTextoUser: { backgroundColor: "#6c63ff", color: "#ffffff", borderBottomRightRadius: 4 },
  balaoTextoIA: { backgroundColor: "#1a1a2e", color: "#ddddee", borderBottomLeftRadius: 4 },
  inputArea: { flexDirection: "row", gap: 10, paddingVertical: 16, alignItems: "flex-end" },
  input: { flex: 1, backgroundColor: "#1a1a2e", borderRadius: 14, padding: 14, color: "#ffffff", fontSize: 14, maxHeight: 100, borderWidth: 1, borderColor: "#2a2a3e" },
  botaoEnviar: { width: 48, height: 48, backgroundColor: "#6c63ff", borderRadius: 14, alignItems: "center", justifyContent: "center" },
  botaoEnviarTexto: { color: "#ffffff", fontSize: 22, fontWeight: "bold" },
});