import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function Index() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>💰</Text>
        <Text style={styles.titulo}>FinanceAI</Text>
        <Text style={styles.subtitulo}>Seu assistente financeiro com IA</Text>
      </View>

      <View style={styles.cards}>
        <View style={styles.card}>
          <Text style={styles.cardEmoji}>🎯</Text>
          <Text style={styles.cardTitulo}>Quite suas dívidas</Text>
          <Text style={styles.cardTexto}>Plano personalizado para sair do vermelho</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardEmoji}>🤖</Text>
          <Text style={styles.cardTitulo}>IA Financeira</Text>
          <Text style={styles.cardTexto}>Tire dúvidas e receba conselhos na hora</Text>
        </View>
      </View>

      <View style={styles.botoes}>
        <TouchableOpacity style={styles.botaoPrimario} onPress={() => router.push("/dividas")}>
          <Text style={styles.botaoPrimarioTexto}>Começar agora</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.botaoSecundario} onPress={() => router.push("/chat")}>
          <Text style={styles.botaoSecundarioTexto}>Falar com a IA</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f0f1a", padding: 24, justifyContent: "space-between" },
  header: { alignItems: "center", marginTop: 80 },
  logo: { fontSize: 64 },
  titulo: { fontSize: 32, fontWeight: "bold", color: "#ffffff", marginTop: 16 },
  subtitulo: { fontSize: 16, color: "#8888aa", marginTop: 8, textAlign: "center" },
  cards: { gap: 12 },
  card: { backgroundColor: "#1a1a2e", borderRadius: 16, padding: 20 },
  cardEmoji: { fontSize: 32 },
  cardTitulo: { fontSize: 18, fontWeight: "600", color: "#ffffff", marginTop: 12 },
  cardTexto: { fontSize: 14, color: "#8888aa", marginTop: 4 },
  botoes: { gap: 12, marginBottom: 40 },
  botaoPrimario: { backgroundColor: "#6c63ff", borderRadius: 14, padding: 18, alignItems: "center" },
  botaoPrimarioTexto: { color: "#ffffff", fontSize: 16, fontWeight: "bold" },
  botaoSecundario: { borderRadius: 14, padding: 18, alignItems: "center" },
  botaoSecundarioTexto: { color: "#6c63ff", fontSize: 16 },
});