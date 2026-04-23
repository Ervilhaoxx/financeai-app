import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const dividasExemplo = [
  { nome: "Cartão Nubank", valor: 3500, juros: 15 },
  { nome: "Empréstimo CEF", valor: 8000, juros: 4 },
  { nome: "Pix amigo", valor: 1000, juros: 0 },
];

function calcularPlano(dividas: any[], pagamentoMensal: number) {
  const ordenadas = [...dividas].sort((a, b) => b.juros - a.juros);
  let meses = 0;
  let saldos = ordenadas.map(d => ({ ...d, saldo: d.valor }));
  let totalJuros = 0;

  while (saldos.some(d => d.saldo > 0) && meses < 360) {
    meses++;
    let disponivel = pagamentoMensal;
    saldos = saldos.map(d => {
      if (d.saldo <= 0) return d;
      const jurosmes = d.saldo * (d.juros / 100);
      totalJuros += jurosmes;
      d.saldo = d.saldo + jurosmes;
      return d;
    });
    for (let i = 0; i < saldos.length; i++) {
      if (saldos[i].saldo <= 0) continue;
      const pago = Math.min(disponivel, saldos[i].saldo);
      saldos[i].saldo -= pago;
      disponivel -= pago;
      if (disponivel <= 0) break;
    }
  }
  return { meses, totalJuros };
}

export default function Plano() {
  const total = dividasExemplo.reduce((a, d) => a + d.valor, 0);
  const pagamento = 800;
  const { meses, totalJuros } = calcularPlano(dividasExemplo, pagamento);
  const ordenadas = [...dividasExemplo].sort((a, b) => b.juros - a.juros);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.titulo}>Seu Plano de Quitação</Text>
      <Text style={styles.subtitulo}>Método avalanche — paga menos juros</Text>

      <View style={styles.resumo}>
        <View style={styles.resumoItem}>
          <Text style={styles.resumoLabel}>Total em dívidas</Text>
          <Text style={styles.resumoValor}>R$ {total.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</Text>
        </View>
        <View style={styles.divisor} />
        <View style={styles.resumoItem}>
          <Text style={styles.resumoLabel}>Pagando por mês</Text>
          <Text style={[styles.resumoValor, { color: "#6c63ff" }]}>R$ {pagamento.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</Text>
        </View>
        <View style={styles.divisor} />
        <View style={styles.resumoItem}>
          <Text style={styles.resumoLabel}>Livre em</Text>
          <Text style={[styles.resumoValor, { color: "#4caf50" }]}>{meses} meses</Text>
        </View>
        <View style={styles.divisor} />
        <View style={styles.resumoItem}>
          <Text style={styles.resumoLabel}>Total em juros</Text>
          <Text style={[styles.resumoValor, { color: "#ff6b6b" }]}>R$ {totalJuros.toFixed(0)}</Text>
        </View>
      </View>

      <Text style={styles.secaoTitulo}>Ordem de pagamento</Text>
      <Text style={styles.secaoSub}>Quite as dívidas nessa ordem para economizar mais</Text>

      {ordenadas.map((d, i) => (
        <View key={i} style={styles.card}>
          <View style={styles.cardNumero}>
            <Text style={styles.cardNumeroTexto}>{i + 1}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardNome}>{d.nome}</Text>
            <Text style={styles.cardJuros}>{d.juros > 0 ? `${d.juros}% ao mês` : "Sem juros"}</Text>
          </View>
          <Text style={styles.cardValor}>R$ {d.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</Text>
        </View>
      ))}

      <View style={styles.dicaCard}>
        <Text style={styles.dicaEmoji}>💡</Text>
        <Text style={styles.dicaTexto}>
          Pagando R$ 200 a mais por mês você quitaria tudo {Math.round(meses * 0.25)} meses antes e economizaria R$ {(totalJuros * 0.3).toFixed(0)} em juros.
        </Text>
      </View>

      <TouchableOpacity style={styles.botaoIA}>
        <Text style={styles.botaoIATexto}>🤖 Perguntar para a IA financeira</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f0f1a", padding: 24 },
  titulo: { fontSize: 28, fontWeight: "bold", color: "#ffffff", marginTop: 60 },
  subtitulo: { fontSize: 14, color: "#6c63ff", marginTop: 4, marginBottom: 24 },
  resumo: { backgroundColor: "#1a1a2e", borderRadius: 16, padding: 20, marginBottom: 32 },
  resumoItem: { paddingVertical: 10 },
  resumoLabel: { fontSize: 12, color: "#8888aa" },
  resumoValor: { fontSize: 20, fontWeight: "bold", color: "#ffffff", marginTop: 2 },
  divisor: { height: 0.5, backgroundColor: "#2a2a3e" },
  secaoTitulo: { fontSize: 18, fontWeight: "600", color: "#ffffff", marginBottom: 4 },
  secaoSub: { fontSize: 13, color: "#8888aa", marginBottom: 16 },
  card: { backgroundColor: "#1a1a2e", borderRadius: 14, padding: 16, flexDirection: "row", alignItems: "center", marginBottom: 10, gap: 14 },
  cardNumero: { width: 32, height: 32, borderRadius: 16, backgroundColor: "#6c63ff", alignItems: "center", justifyContent: "center" },
  cardNumeroTexto: { color: "#ffffff", fontWeight: "bold", fontSize: 14 },
  cardNome: { fontSize: 15, fontWeight: "500", color: "#ffffff" },
  cardJuros: { fontSize: 12, color: "#ff6b6b", marginTop: 2 },
  cardValor: { fontSize: 15, fontWeight: "bold", color: "#ffffff" },
  dicaCard: { backgroundColor: "#1a1a2e", borderRadius: 14, padding: 18, flexDirection: "row", gap: 12, marginTop: 8, marginBottom: 16, borderLeftWidth: 3, borderLeftColor: "#6c63ff" },
  dicaEmoji: { fontSize: 20 },
  dicaTexto: { fontSize: 13, color: "#aaaacc", flex: 1, lineHeight: 20 },
  botaoIA: { backgroundColor: "#6c63ff", borderRadius: 14, padding: 18, alignItems: "center", marginBottom: 40 },
  botaoIATexto: { color: "#ffffff", fontSize: 15, fontWeight: "bold" },
});