import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import Markdown from "react-native-markdown-display";
import { useTema } from "./tema";

type Mensagem = { role: "user" | "assistant"; content: string };

const SYSTEM_PROMPT = `Você é o FinanceAI, um assistente financeiro pessoal brasileiro super inteligente e amigável. 
Você responde qualquer pergunta que o usuário fizer, sempre em português brasileiro.
Quando a pergunta for sobre finanças, dívidas, investimentos ou dinheiro, você dá conselhos práticos e específicos com valores em reais (R$).
Quando a pergunta for sobre outros assuntos, você responde de forma natural e útil como um assistente geral.
Seja direto, empático e use linguagem simples. Máximo 4 parágrafos por resposta.`;

const API_KEY = process.env.EXPO_PUBLIC_ANTHROPIC_KEY || "";

export default function Chat() {
  const { cores } = useTema();
  const [mensagens, setMensagens] = useState<Mensagem[]>([
    { role: "assistant", content: "Olá! Sou o FinanceAI 👋 Pode me perguntar qualquer coisa — finanças, dívidas, investimentos, ou qualquer outro assunto. Como posso te ajudar hoje?" }
  ]);
  const [input, setInput] = useState("");
  const [carregando, setCarregando] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const markdownStyles = {
    body: { color: cores.texto, fontSize: 14, lineHeight: 22 },
    strong: { color: cores.texto, fontWeight: "bold" as const },
    bullet_list: { color: cores.texto },
    ordered_list: { color: cores.texto },
    list_item: { color: cores.texto },
    paragraph: { color: cores.texto, marginBottom: 4 },
  };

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
      setMensagens([...novaLista, { role: "assistant", content: "Erro ao conectar. Tente novamente." }]);
    } finally {
      setCarregando(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }

  return (
    <KeyboardAvoidingView style={[s.container, { backgroundColor: cores.bg }]} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <Text style={[s.titulo, { color: cores.texto }]}>FinanceAI Chat</Text>
      <Text style={[s.subtitulo, { color: cores.textoSub }]}>Pergunte qualquer coisa</Text>

      <ScrollView ref={scrollRef} style={s.chat} contentContainerStyle={{ paddingBottom: 16 }}>
        {mensagens.map((m, i) => (
          <View key={i} style={[s.balao, m.role === "user" ? s.balaoUser : s.balaoIA]}>
            {m.role === "assistant" && <Text style={s.balaoEmoji}>🤖</Text>}
            <View style={[s.balaoTexto, m.role === "user"
              ? { backgroundColor: cores.primario, borderBottomRightRadius: 4 }
              : { backgroundColor: cores.card, borderBottomLeftRadius: 4 }
            ]}>
              {m.role === "user" ? (
                <Text style={{ color: "#ffffff", fontSize: 14 }}>{m.content}</Text>
              ) : (
                <Markdown style={markdownStyles}>{m.content}</Markdown>
              )}
            </View>
          </View>
        ))}
        {carregando && (
          <View style={[s.balao, s.balaoIA]}>
            <Text style={s.balaoEmoji}>🤖</Text>
            <View style={[s.balaoTexto, { backgroundColor: cores.card }]}>
              <Text style={{ color: cores.textoSub, fontSize: 14 }}>Digitando...</Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={[s.inputArea, { borderTopColor: cores.borda }]}>
        <TextInput
          style={[s.input, { backgroundColor: cores.card, color: cores.texto, borderColor: cores.borda }]}
          placeholder="Pergunte qualquer coisa..."
          placeholderTextColor={cores.textoSub}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={enviar}
          multiline
        />
        <TouchableOpacity style={[s.botaoEnviar, { backgroundColor: cores.primario }]} onPress={enviar}>
          <Text style={s.botaoEnviarTexto}>↑</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingBottom: 0 },
  titulo: { fontSize: 28, fontWeight: "bold", marginTop: 60 },
  subtitulo: { fontSize: 14, marginTop: 4, marginBottom: 16 },
  chat: { flex: 1 },
  balao: { flexDirection: "row", gap: 8, marginBottom: 12, alignItems: "flex-start" },
  balaoUser: { justifyContent: "flex-end" },
  balaoIA: { justifyContent: "flex-start" },
  balaoEmoji: { fontSize: 20, marginTop: 2 },
  balaoTexto: { maxWidth: "80%", borderRadius: 16, padding: 14 },
  inputArea: { flexDirection: "row", gap: 10, paddingVertical: 16, alignItems: "flex-end", borderTopWidth: 1 },
  input: { flex: 1, borderRadius: 14, padding: 14, fontSize: 14, maxHeight: 100, borderWidth: 1 },
  botaoEnviar: { width: 48, height: 48, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  botaoEnviarTexto: { color: "#ffffff", fontSize: 22, fontWeight: "bold" },
});