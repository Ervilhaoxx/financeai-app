import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useTema } from "./tema";

export default function Index() {
  const router = useRouter();
  const { cores } = useTema();

  return (
    <View style={[styles.container, { backgroundColor: cores.bg }]}>
      <View style={styles.header}>
        <Text style={styles.logo}>💰</Text>
        <Text style={[styles.titulo, { color: cores.texto }]}>FinanceAI</Text>
        <Text style={[styles.subtitulo, { color: cores.textoSub }]}>Seu assistente financeiro com IA</Text>
      </View>

      <View style={styles.cards}>
        <View style={[styles.card, { backgroundColor: cores.card }]}>
          <Text style={styles.cardEmoji}>🎯</Text>
          <Text style={[styles.cardTitulo, { color: cores.texto }]}>Quite suas dívidas</Text>
          <Text style={[styles.cardTexto, { color: cores.textoSub }]}>Plano personalizado para sair do vermelho</Text>
        </View>
        <View style={[styles.card, { backgroundColor: cores.card }]}>
          <Text style={styles.cardEmoji}>🤖</Text>
          <Text style={[styles.cardTitulo, { color: cores.texto }]}>IA Financeira</Text>
          <Text style={[styles.cardTexto, { color: cores.textoSub }]}>Tire dúvidas e receba conselhos na hora</Text>
        </View>
      </View>

      <View style={styles.botoes}>
        <TouchableOpacity style={[styles.botaoPrimario, { backgroundColor: cores.primario }]} onPress={() => router.push("/dividas")}>
          <Text style={styles.botaoPrimarioTexto}>Começar agora</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.botaoSecundario} onPress={() => router.push("/chat")}>
          <Text style={[styles.botaoSecundarioTexto, { color: cores.primario }]}>Falar com a IA</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: "space-between" },
  header: { alignItems: "center", marginTop: 80 },
  logo: { fontSize: 64 },
  titulo: { fontSize: 32, fontWeight: "bold", marginTop: 16 },
  subtitulo: { fontSize: 16, marginTop: 8, textAlign: "center" },
  cards: { gap: 12 },
  card: { borderRadius: 16, padding: 20 },
  cardEmoji: { fontSize: 32 },
  cardTitulo: { fontSize: 18, fontWeight: "600", marginTop: 12 },
  cardTexto: { fontSize: 14, marginTop: 4 },
  botoes: { gap: 12, marginBottom: 40 },
  botaoPrimario: { borderRadius: 14, padding: 18, alignItems: "center" },
  botaoPrimarioTexto: { color: "#ffffff", fontSize: 16, fontWeight: "bold" },
  botaoSecundario: { borderRadius: 14, padding: 18, alignItems: "center" },
  botaoSecundarioTexto: { fontSize: 16 },
});