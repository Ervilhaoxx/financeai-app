import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { supabase } from "./supabase";
import { useTema } from "./tema";

type Divida = { id: number; nome: string; valor: number; juros: number };

function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function calcularPlano(dividas: Divida[], pagamentoMensal: number) {
  if (dividas.length === 0) return { meses: 0, totalJuros: 0 };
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
  const { cores } = useTema();
  const [dividas, setDividas] = useState<Divida[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pagamento = 800;

  useEffect(() => { carregarDividas(); }, []);

  async function carregarDividas() {
    const { data, error } = await supabase.from("dividas").select("id, nome, valor, juros").order("juros", { ascending: false });
    if (!error && data) setDividas(data);
    setLoading(false);
  }

  const total = dividas.reduce((a, d) => a + d.valor, 0);
  const { meses, totalJuros } = calcularPlano(dividas, pagamento);
  const economiaExtra = totalJuros * 0.3;
  const mesesExtra = Math.round(meses * 0.25);

  if (loading) {
    return (
      <View style={[s.centro, { backgroundColor: cores.bg }]}>
        <ActivityIndicator size="large" color={cores.primario} />
      </View>
    );
  }

  if (dividas.length === 0) {
    return (
      <View style={[s.centro, { backgroundColor: cores.bg, padding: 32 }]}>
        <Text style={{ fontSize: 48, marginBottom: 16 }}>📋</Text>
        <Text style={[s.vazioTitulo, { color: cores.texto }]}>Nenhuma dívida cadastrada</Text>
        <Text style={[s.vazioSub, { color: cores.textoSub }]}>Cadastre suas dívidas primeiro para ver seu plano de quitação</Text>
        <TouchableOpacity style={[s.btnCadastrar, { backgroundColor: cores.primario }]} onPress={() => router.push("/dividas")}>
          <Text style={s.btnCadastrarTexto}>Cadastrar dívidas</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={[s.container, { backgroundColor: cores.bg }]}>
      <Text style={[s.titulo, { color: cores.texto }]}>Seu Plano de Quitação</Text>
      <Text style={[s.subtitulo, { color: cores.primario }]}>Método avalanche — paga menos juros</Text>

      <View style={[s.resumo, { backgroundColor: cores.card }]}>
        <View style={s.resumoItem}>
          <Text style={[s.resumoLabel, { color: cores.textoSub }]}>Total em dívidas</Text>
          <Text style={[s.resumoValor, { color: cores.texto }]}>{formatarMoeda(total)}</Text>
        </View>
        <View style={[s.divisor, { backgroundColor: cores.borda }]} />
        <View style={s.resumoItem}>
          <Text style={[s.resumoLabel, { color: cores.textoSub }]}>Pagando por mês</Text>
          <Text style={[s.resumoValor, { color: cores.primario }]}>{formatarMoeda(pagamento)}</Text>
        </View>
        <View style={[s.divisor, { backgroundColor: cores.borda }]} />
        <View style={s.resumoItem}>
          <Text style={[s.resumoLabel, { color: cores.textoSub }]}>Livre em</Text>
          <Text style={[s.resumoValor, { color: "#4caf50" }]}>{meses} meses</Text>
        </View>
        <View style={[s.divisor, { backgroundColor: cores.borda }]} />
        <View style={s.resumoItem}>
          <Text style={[s.resumoLabel, { color: cores.textoSub }]}>Total em juros</Text>
          <Text style={[s.resumoValor, { color: "#ff6b6b" }]}>{formatarMoeda(totalJuros)}</Text>
        </View>
      </View>

      <Text style={[s.secaoTitulo, { color: cores.texto }]}>Ordem de pagamento</Text>
      <Text style={[s.secaoSub, { color: cores.textoSub }]}>Quite as dívidas nessa ordem para economizar mais</Text>

      {dividas.map((d, i) => (
        <View key={d.id} style={[s.card, { backgroundColor: cores.card }]}>
          <View style={[s.cardNumero, { backgroundColor: cores.primario }]}>
            <Text style={s.cardNumeroTexto}>{i + 1}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[s.cardNome, { color: cores.texto }]}>{d.nome}</Text>
            <Text style={s.cardJuros}>{d.juros > 0 ? `${d.juros}% ao mês` : "Sem juros"}</Text>
          </View>
          <Text style={[s.cardValor, { color: cores.texto }]}>{formatarMoeda(d.valor)}</Text>
        </View>
      ))}

      {totalJuros > 0 && (
        <View style={[s.dicaCard, { backgroundColor: cores.card, borderLeftColor: cores.primario }]}>
          <Text style={s.dicaEmoji}>💡</Text>
          <Text style={[s.dicaTexto, { color: cores.textoSub }]}>
            Pagando {formatarMoeda(200)} a mais por mês você quitaria tudo {mesesExtra} meses antes e economizaria {formatarMoeda(economiaExtra)} em juros.
          </Text>
        </View>
      )}

      <TouchableOpacity style={[s.botaoIA, { backgroundColor: cores.primario }]} onPress={() => router.push("/chat")}>
        <Text style={s.botaoIATexto}>🤖 Perguntar para a IA financeira</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  centro: { flex: 1, alignItems: "center", justifyContent: "center" },
  titulo: { fontSize: 28, fontWeight: "bold", marginTop: 60 },
  subtitulo: { fontSize: 14, marginTop: 4, marginBottom: 24 },
  resumo: { borderRadius: 16, padding: 20, marginBottom: 32 },
  resumoItem: { paddingVertical: 10 },
  resumoLabel: { fontSize: 12 },
  resumoValor: { fontSize: 20, fontWeight: "bold", marginTop: 2 },
  divisor: { height: 0.5 },
  secaoTitulo: { fontSize: 18, fontWeight: "600", marginBottom: 4 },
  secaoSub: { fontSize: 13, marginBottom: 16 },
  card: { borderRadius: 14, padding: 16, flexDirection: "row", alignItems: "center", marginBottom: 10, gap: 14 },
  cardNumero: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  cardNumeroTexto: { color: "#ffffff", fontWeight: "bold", fontSize: 14 },
  cardNome: { fontSize: 15, fontWeight: "500" },
  cardJuros: { fontSize: 12, color: "#ff6b6b", marginTop: 2 },
  cardValor: { fontSize: 15, fontWeight: "bold" },
  dicaCard: { borderRadius: 14, padding: 18, flexDirection: "row", gap: 12, marginTop: 8, marginBottom: 16, borderLeftWidth: 3 },
  dicaEmoji: { fontSize: 20 },
  dicaTexto: { fontSize: 13, flex: 1, lineHeight: 20 },
  botaoIA: { borderRadius: 14, padding: 18, alignItems: "center", marginBottom: 40 },
  botaoIATexto: { color: "#ffffff", fontSize: 15, fontWeight: "bold" },
  vazioTitulo: { fontSize: 20, fontWeight: "bold", marginBottom: 8, textAlign: "center" },
  vazioSub: { fontSize: 14, textAlign: "center", marginBottom: 24 },
  btnCadastrar: { borderRadius: 12, padding: 16, paddingHorizontal: 32 },
  btnCadastrarTexto: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});