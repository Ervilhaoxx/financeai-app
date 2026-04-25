import { useEffect, useState } from "react";
import { Dimensions, ScrollView, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Rect, Text as SvgText } from "react-native-svg";
import { supabase } from "./supabase";
import { useTema } from "./tema";

const { width } = Dimensions.get("window");
const W = width - 48;

function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

type Divida = { nome: string; valor: number; juros: number };
type Financa = { mes: string; salario: number; gastos: number; investimentos: number; saldo: number };
const CORES = ["#FF6B6B", "#FFD166", "#06D6A0", "#118AB2", "#7B2FBE", "#F77F00", "#6C63FF"];

export default function Graficos() {
  const { cores } = useTema();
  const [dividas, setDividas] = useState<Divida[]>([]);
  const [financas, setFinancas] = useState<Financa[]>([]);

  useEffect(() => { carregar(); }, []);

  async function carregar() {
    const [{ data: d }, { data: f }] = await Promise.all([
      supabase.from("dividas").select("nome, valor, juros").order("valor", { ascending: false }),
      supabase.from("financas").select("*").order("created_at", { ascending: true }),
    ]);
    if (d) setDividas(d);
    if (f) setFinancas(f);
  }

  const totalDividas = dividas.reduce((s, d) => s + d.valor, 0);
  const ultimaFinanca = financas[financas.length - 1];
  const sobra = ultimaFinanca ? ultimaFinanca.salario - ultimaFinanca.gastos - ultimaFinanca.investimentos : 0;
  const ultimos6 = financas.slice(-6);
  const maxHistorico = Math.max(...ultimos6.map(f => f.salario), 1);

  return (
    <View style={[s.container, { backgroundColor: cores.bg }]}>
      <View style={s.header}>
        <Text style={[s.titulo, { color: cores.texto }]}>📊 Dashboard</Text>
        <Text style={[s.subtitulo, { color: cores.textoSub }]}>Visão completa das suas finanças</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>

        {/* Cards de resumo 2x2 */}
        <View style={s.grid2}>
          {[
            { label: "Total Dívidas", valor: formatarMoeda(totalDividas), cor: "#FF6B6B", emoji: "💳" },
            { label: "Saldo do Mês", valor: ultimaFinanca ? formatarMoeda(ultimaFinanca.saldo) : "—", cor: cores.primario, emoji: "🏦" },
            { label: "Gastos do Mês", valor: ultimaFinanca ? formatarMoeda(ultimaFinanca.gastos) : "—", cor: "#FFD166", emoji: "💸" },
            { label: "Sobrou", valor: formatarMoeda(sobra), cor: sobra >= 0 ? "#00e678" : "#FF6B6B", emoji: "✨" },
          ].map((c, i) => (
            <View key={i} style={[s.cardResumo, { backgroundColor: cores.card, borderColor: c.cor + "44" }]}>
              <Text style={{ fontSize: 22 }}>{c.emoji}</Text>
              <Text style={[s.cardLabel, { color: cores.textoSub }]}>{c.label}</Text>
              <Text style={[s.cardValor, { color: c.cor }]}>{c.valor}</Text>
            </View>
          ))}
        </View>

        {/* Barras verticais de dívidas */}
        {dividas.length > 0 && (
          <View style={[s.secao, { backgroundColor: cores.card, borderColor: cores.borda }]}>
            <Text style={[s.secaoTitulo, { color: cores.textoSub }]}>💳 Dívidas por valor</Text>
            <Svg width={W - 32} height={140}>
              {dividas.slice(0, 6).map((d, i) => {
                const total = dividas.slice(0, 6).length;
                const barW = (W - 32) / total - 8;
                const barH = Math.max((d.valor / dividas[0].valor) * 110, 4);
                const x = i * ((W - 32) / total) + 4;
                const y = 120 - barH;
                return (
                  <Rect key={i} x={x} y={y} width={barW} height={barH}
                    fill={CORES[i % CORES.length]} rx={4} />
                );
              })}
            </Svg>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
              {dividas.slice(0, 6).map((d, i) => (
                <View key={i} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: CORES[i % CORES.length] }} />
                  <Text style={{ color: cores.textoSub, fontSize: 11 }}>{d.nome} ({formatarMoeda(d.valor)})</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Análise mensal com círculos */}
        {ultimaFinanca && (
          <View style={[s.secao, { backgroundColor: cores.card, borderColor: cores.borda }]}>
            <Text style={[s.secaoTitulo, { color: cores.textoSub }]}>📅 Análise mensal — {ultimaFinanca.mes}</Text>
            <View style={s.grid2}>
              {[
                { label: "Salário", valor: ultimaFinanca.salario, cor: "#00e678" },
                { label: "Gastos", valor: ultimaFinanca.gastos, cor: "#FF6B6B" },
                { label: "Investido", valor: ultimaFinanca.investimentos, cor: "#FFD166" },
                { label: "Saldo", valor: ultimaFinanca.saldo, cor: cores.primario },
              ].map((item, i) => {
                const pct = Math.min((item.valor / ultimaFinanca.salario) * 100, 100);
                const r = 28, circum = 2 * Math.PI * r;
                const dash = (pct / 100) * circum;
                return (
                  <View key={i} style={[s.cardCirculo, { backgroundColor: cores.card2 }]}>
                    <Svg width={72} height={72} viewBox="0 0 72 72">
                      <Circle cx={36} cy={36} r={r} fill="none" stroke={cores.card} strokeWidth={6} />
                      <Circle cx={36} cy={36} r={r} fill="none" stroke={item.cor} strokeWidth={6}
                        strokeDasharray={`${dash} ${circum}`} strokeLinecap="round"
                        transform="rotate(-90 36 36)" />
                      <SvgText x={36} y={40} textAnchor="middle" fontSize={9} fill={item.cor} fontWeight="bold">
                        {pct.toFixed(0)}%
                      </SvgText>
                    </Svg>
                    <Text style={{ color: cores.textoSub, fontSize: 11, marginTop: 4 }}>{item.label}</Text>
                    <Text style={{ color: item.cor, fontSize: 12, fontWeight: "bold" }}>{formatarMoeda(item.valor)}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Histórico barras agrupadas */}
        {ultimos6.length > 1 && (
          <View style={[s.secao, { backgroundColor: cores.card, borderColor: cores.borda }]}>
            <Text style={[s.secaoTitulo, { color: cores.textoSub }]}>📈 Histórico — Salário vs Gastos</Text>
            <Svg width={W - 32} height={130}>
              {ultimos6.map((f, i) => {
                const total = ultimos6.length;
                const grupoW = (W - 32) / total;
                const barW = grupoW / 2 - 4;
                const hSal = Math.max((f.salario / maxHistorico) * 100, 2);
                const hGas = Math.max((f.gastos / maxHistorico) * 100, 2);
                const xSal = i * grupoW + 4;
                const xGas = i * grupoW + barW + 6;
                return (
                  <Rect key={`s${i}`} x={xSal} y={110 - hSal} width={barW} height={hSal} fill="#00e678" rx={3} />
                );
              })}
              {ultimos6.map((f, i) => {
                const total = ultimos6.length;
                const grupoW = (W - 32) / total;
                const barW = grupoW / 2 - 4;
                const hGas = Math.max((f.gastos / maxHistorico) * 100, 2);
                const xGas = i * grupoW + barW + 6;
                return (
                  <Rect key={`g${i}`} x={xGas} y={110 - hGas} width={barW} height={hGas} fill="#FF6B6B" rx={3} />
                );
              })}
              {ultimos6.map((f, i) => {
                const total = ultimos6.length;
                const grupoW = (W - 32) / total;
                const xCenter = i * grupoW + grupoW / 2;
                return (
                  <SvgText key={`t${i}`} x={xCenter} y={126} textAnchor="middle" fontSize={9} fill={cores.textoSub}>
                    {f.mes.slice(0, 3)}
                  </SvgText>
                );
              })}
            </Svg>
            <View style={{ flexDirection: "row", gap: 16, marginTop: 4 }}>
              <Text style={{ color: "#00e678", fontSize: 11 }}>● Salário</Text>
              <Text style={{ color: "#FF6B6B", fontSize: 11 }}>● Gastos</Text>
            </View>
          </View>
        )}

        {dividas.length === 0 && financas.length === 0 && (
          <View style={s.vazio}>
            <Text style={{ fontSize: 48, marginBottom: 12 }}>📊</Text>
            <Text style={[s.vazioTexto, { color: cores.texto }]}>Nenhum dado ainda</Text>
            <Text style={[s.vazioSub, { color: cores.textoSub }]}>Cadastre dívidas e registre seus meses</Text>
          </View>
        )}

      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 12 },
  titulo: { fontSize: 28, fontWeight: "bold" },
  subtitulo: { fontSize: 14, marginTop: 4 },
  grid2: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 16 },
  cardResumo: { width: "47%", borderRadius: 14, padding: 14, borderWidth: 1.5, gap: 4 },
  cardLabel: { fontSize: 11, marginTop: 4 },
  cardValor: { fontSize: 15, fontWeight: "bold" },
  cardCirculo: { width: "47%", borderRadius: 12, padding: 12, alignItems: "center" },
  secao: { borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1 },
  secaoTitulo: { fontSize: 12, fontWeight: "700", marginBottom: 12, textTransform: "uppercase", letterSpacing: 1 },
  vazio: { alignItems: "center", paddingVertical: 50 },
  vazioTexto: { fontSize: 16, fontWeight: "bold" },
  vazioSub: { fontSize: 13, textAlign: "center", marginTop: 6 },
});