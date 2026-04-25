import { useEffect, useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { supabase } from "./supabase";
import { useTema } from "./tema";

function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function mascaraValor(texto: string): { display: string; numero: number } {
  const apenas = texto.replace(/\D/g, "");
  const numero = parseFloat(apenas) / 100 || 0;
  const display = numero.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  return { display, numero };
}

const MESES = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
type Financa = { id: number; mes: string; salario: number; gastos: number; investimentos: number; saldo: number };

export default function Financas() {
  const { cores } = useTema();
  const [financas, setFinancas] = useState<Financa[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [mesSel, setMesSel] = useState(MESES[new Date().getMonth()]);
  const [salarioDisplay, setSalarioDisplay] = useState("R$ 0,00");
  const [salarioNum, setSalarioNum] = useState(0);
  const [gastosDisplay, setGastosDisplay] = useState("R$ 0,00");
  const [gastosNum, setGastosNum] = useState(0);
  const [investDisplay, setInvestDisplay] = useState("R$ 0,00");
  const [investNum, setInvestNum] = useState(0);
  const [saldoDisplay, setSaldoDisplay] = useState("R$ 0,00");
  const [saldoNum, setSaldoNum] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => { carregar(); }, []);

  async function carregar() {
    const { data } = await supabase.from("financas").select("*").order("created_at", { ascending: false });
    if (data) setFinancas(data);
  }

  async function salvar() {
    if (salarioNum <= 0) return;
    setLoading(true);
    const { error } = await supabase.from("financas").insert({ mes: mesSel, salario: salarioNum, gastos: gastosNum, investimentos: investNum, saldo: saldoNum });
    if (!error) {
      setModalVisible(false);
      setSalarioDisplay("R$ 0,00"); setSalarioNum(0);
      setGastosDisplay("R$ 0,00"); setGastosNum(0);
      setInvestDisplay("R$ 0,00"); setInvestNum(0);
      setSaldoDisplay("R$ 0,00"); setSaldoNum(0);
      carregar();
    }
    setLoading(false);
  }

  const ultimo = financas[0];
  const sobra = ultimo ? ultimo.salario - ultimo.gastos - ultimo.investimentos : 0;

  return (
    <View style={[s.container, { backgroundColor: cores.bg }]}>
      <View style={s.header}>
        <Text style={[s.titulo, { color: cores.texto }]}>💰 Minhas Finanças</Text>
        <Text style={[s.subtitulo, { color: cores.textoSub }]}>Controle mensal do seu dinheiro</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {ultimo && (
          <View style={[s.resumoCard, { backgroundColor: cores.card, borderColor: cores.primario + "33" }]}>
            <Text style={[s.resumoMes, { color: cores.primario }]}>{ultimo.mes}</Text>
            <View style={s.resumoGrid}>
              <View style={s.resumoItem}>
                <Text style={[s.resumoLabel, { color: cores.textoSub }]}>💵 Salário</Text>
                <Text style={[s.resumoValor, { color: "#00e678" }]}>{formatarMoeda(ultimo.salario)}</Text>
              </View>
              <View style={s.resumoItem}>
                <Text style={[s.resumoLabel, { color: cores.textoSub }]}>💸 Gastos</Text>
                <Text style={[s.resumoValor, { color: "#FF6B6B" }]}>{formatarMoeda(ultimo.gastos)}</Text>
              </View>
              <View style={s.resumoItem}>
                <Text style={[s.resumoLabel, { color: cores.textoSub }]}>📈 Investido</Text>
                <Text style={[s.resumoValor, { color: "#FFD166" }]}>{formatarMoeda(ultimo.investimentos)}</Text>
              </View>
              <View style={s.resumoItem}>
                <Text style={[s.resumoLabel, { color: cores.textoSub }]}>🏦 Saldo</Text>
                <Text style={[s.resumoValor, { color: cores.primario }]}>{formatarMoeda(ultimo.saldo)}</Text>
              </View>
            </View>
            <View style={[s.sobraCard, { backgroundColor: cores.bg }]}>
              <Text style={[s.sobraLabel, { color: cores.textoSub }]}>Sobrou no mês</Text>
              <Text style={[s.sobraValor, { color: sobra >= 0 ? "#00e678" : "#FF6B6B" }]}>{formatarMoeda(sobra)}</Text>
            </View>
          </View>
        )}

        {financas.length > 0 && (
          <View style={[s.secao, { backgroundColor: cores.card, borderColor: cores.borda }]}>
            <Text style={[s.secaoTitulo, { color: cores.textoSub }]}>Histórico</Text>
            {financas.map((f) => (
              <View key={f.id} style={[s.historicoItem, { borderBottomColor: cores.borda }]}>
                <Text style={[s.historicoMes, { color: cores.texto }]}>{f.mes}</Text>
                <View style={s.historicoValores}>
                  <Text style={s.historicoSalario}>{formatarMoeda(f.salario)}</Text>
                  <Text style={s.historicoGastos}>-{formatarMoeda(f.gastos)}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {financas.length === 0 && (
          <View style={s.vazio}>
            <Text style={{ fontSize: 56, marginBottom: 12 }}>💰</Text>
            <Text style={[s.vazioTexto, { color: cores.texto }]}>Nenhum registro ainda</Text>
            <Text style={[s.vazioSub, { color: cores.textoSub }]}>Adicione os dados do mês atual!</Text>
          </View>
        )}
      </ScrollView>

      <TouchableOpacity style={[s.fab, { backgroundColor: cores.primario }]} onPress={() => setModalVisible(true)}>
        <Text style={s.fabTexto}>+ Registrar mês</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={s.modalOverlay}>
          <ScrollView>
            <View style={[s.modalBox, { backgroundColor: cores.card }]}>
              <Text style={[s.modalTitulo, { color: cores.texto }]}>Registrar mês</Text>
              <Text style={[s.inputLabel, { color: cores.textoSub }]}>Mês</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                {MESES.map((m) => (
                  <TouchableOpacity key={m} onPress={() => setMesSel(m)}
                    style={[s.mesBotao, { backgroundColor: cores.bg, borderColor: cores.borda }, mesSel === m && { backgroundColor: cores.primario, borderColor: cores.primario }]}>
                    <Text style={[s.mesBotaoTexto, { color: cores.textoSub }, mesSel === m && { color: "#fff", fontWeight: "bold" }]}>{m}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {[
                { label: "Salário / Renda", display: salarioDisplay, set: (t: string) => { const { display, numero } = mascaraValor(t); setSalarioDisplay(display); setSalarioNum(numero); } },
                { label: "Gastos do mês", display: gastosDisplay, set: (t: string) => { const { display, numero } = mascaraValor(t); setGastosDisplay(display); setGastosNum(numero); } },
                { label: "Investimentos", display: investDisplay, set: (t: string) => { const { display, numero } = mascaraValor(t); setInvestDisplay(display); setInvestNum(numero); } },
                { label: "Saldo em conta", display: saldoDisplay, set: (t: string) => { const { display, numero } = mascaraValor(t); setSaldoDisplay(display); setSaldoNum(numero); } },
              ].map((campo, i) => (
                <View key={i}>
                  <Text style={[s.inputLabel, { color: cores.textoSub }]}>{campo.label}</Text>
                  <TextInput style={[s.input, { backgroundColor: cores.bg, color: cores.texto, borderColor: cores.borda }]}
                    keyboardType="numeric" value={campo.display} onChangeText={campo.set} />
                </View>
              ))}

              <TouchableOpacity style={[s.btnSalvar, { backgroundColor: cores.primario }]} onPress={salvar} disabled={loading}>
                <Text style={s.btnSalvarTexto}>{loading ? "Salvando..." : "Salvar"}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={s.btnCancelar}>
                <Text style={[s.btnCancelarTexto, { color: cores.textoSub }]}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 12 },
  titulo: { fontSize: 28, fontWeight: "bold" },
  subtitulo: { fontSize: 14, marginTop: 4 },
  resumoCard: { borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1 },
  resumoMes: { fontWeight: "bold", fontSize: 16, marginBottom: 12 },
  resumoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  resumoItem: { width: "47%" },
  resumoLabel: { fontSize: 12, marginBottom: 4 },
  resumoValor: { fontWeight: "bold", fontSize: 16 },
  sobraCard: { marginTop: 12, borderRadius: 10, padding: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sobraLabel: { fontSize: 13 },
  sobraValor: { fontWeight: "bold", fontSize: 18 },
  secao: { borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1 },
  secaoTitulo: { fontSize: 13, fontWeight: "600", marginBottom: 12, textTransform: "uppercase", letterSpacing: 1 },
  historicoItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 10, borderBottomWidth: 1 },
  historicoMes: { fontSize: 14, fontWeight: "500" },
  historicoValores: { alignItems: "flex-end" },
  historicoSalario: { color: "#00e678", fontSize: 13, fontWeight: "bold" },
  historicoGastos: { color: "#FF6B6B", fontSize: 12 },
  vazio: { alignItems: "center", paddingTop: 80 },
  vazioTexto: { fontSize: 18, fontWeight: "bold" },
  vazioSub: { fontSize: 14, marginTop: 6 },
  fab: { position: "absolute", bottom: 24, right: 24, borderRadius: 28, paddingVertical: 14, paddingHorizontal: 24, elevation: 6 },
  fabTexto: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: "#000000aa", justifyContent: "flex-end" },
  modalBox: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 48 },
  modalTitulo: { fontSize: 20, fontWeight: "bold", marginBottom: 16 },
  inputLabel: { fontSize: 13, marginBottom: 6, marginTop: 8 },
  input: { borderRadius: 10, padding: 14, fontSize: 15, marginBottom: 4, borderWidth: 1 },
  mesBotao: { borderRadius: 20, paddingVertical: 8, paddingHorizontal: 16, marginRight: 8, borderWidth: 1 },
  mesBotaoTexto: { fontSize: 13 },
  btnSalvar: { borderRadius: 10, padding: 14, alignItems: "center", marginTop: 16, marginBottom: 10 },
  btnSalvarTexto: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  btnCancelar: { alignItems: "center", padding: 12 },
  btnCancelarTexto: { fontSize: 15 },
});