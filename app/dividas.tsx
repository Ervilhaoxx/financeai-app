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
  const display = numero.toLocaleString("pt-BR", { minimumFractionDigits: 2 });
  return { display, numero };
}

export default function Dividas() {
  const { cores } = useTema();
  const [nome, setNome] = useState("");
  const [valorDisplay, setValorDisplay] = useState("0,00");
  const [valorNumero, setValorNumero] = useState(0);
  const [juros, setJuros] = useState("");
  const [dividas, setDividas] = useState<any[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [confirmarModal, setConfirmarModal] = useState(false);
  const [dividaParaExcluir, setDividaParaExcluir] = useState<any>(null);

  useEffect(() => { carregarDividas(); }, []);

  async function carregarDividas() {
    const { data } = await supabase.from("dividas").select("*").order("created_at", { ascending: false });
    if (data) setDividas(data);
  }

  async function adicionarDivida() {
    if (!nome || valorNumero <= 0) return;
    setCarregando(true);
    const { error } = await supabase.from("dividas").insert({ nome, valor: valorNumero, juros: parseFloat(juros) || 0 });
    if (!error) { setNome(""); setValorDisplay("0,00"); setValorNumero(0); setJuros(""); carregarDividas(); }
    setCarregando(false);
  }

  async function confirmarExclusao() {
    if (!dividaParaExcluir) return;
    await supabase.from("dividas").delete().eq("id", dividaParaExcluir.id);
    setConfirmarModal(false);
    setDividaParaExcluir(null);
    carregarDividas();
  }

  const total = dividas.reduce((acc, d) => acc + d.valor, 0);

  return (
    <ScrollView style={[s.container, { backgroundColor: cores.bg }]}>
      <Text style={[s.titulo, { color: cores.texto }]}>Minhas Dívidas</Text>
      <Text style={[s.subtitulo, { color: cores.textoSub }]}>Cadastre tudo para montar seu plano</Text>

      {total > 0 && (
        <View style={[s.totalCard, { backgroundColor: cores.card }]}>
          <Text style={[s.totalLabel, { color: cores.textoSub }]}>Total em dívidas</Text>
          <Text style={s.totalValor}>{formatarMoeda(total)}</Text>
        </View>
      )}

      <View style={[s.form, { backgroundColor: cores.card }]}>
        <Text style={[s.label, { color: cores.textoSub }]}>Nome da dívida</Text>
        <TextInput style={[s.input, { backgroundColor: cores.bg, color: cores.texto, borderColor: cores.borda }]}
          placeholder="Ex: Cartão Nubank..." placeholderTextColor={cores.textoSub} value={nome} onChangeText={setNome} />
        <Text style={[s.label, { color: cores.textoSub }]}>Valor total (R$)</Text>
        <TextInput style={[s.input, { backgroundColor: cores.bg, color: cores.texto, borderColor: cores.borda }]}
          placeholder="0,00" placeholderTextColor={cores.textoSub} keyboardType="numeric" value={valorDisplay}
          onChangeText={(t) => { const { display, numero } = mascaraValor(t); setValorDisplay(display); setValorNumero(numero); }} />
        <Text style={[s.label, { color: cores.textoSub }]}>Juros ao mês (%) — opcional</Text>
        <TextInput style={[s.input, { backgroundColor: cores.bg, color: cores.texto, borderColor: cores.borda }]}
          placeholder="Ex: 12" placeholderTextColor={cores.textoSub} keyboardType="numeric" value={juros} onChangeText={setJuros} />
        <TouchableOpacity style={[s.botao, { backgroundColor: cores.primario }]} onPress={adicionarDivida} disabled={carregando}>
          <Text style={s.botaoTexto}>{carregando ? "Salvando..." : "+ Adicionar dívida"}</Text>
        </TouchableOpacity>
      </View>

      {dividas.length > 0 && (
        <View style={s.lista}>
          <Text style={[s.listaTitle, { color: cores.texto }]}>Dívidas cadastradas</Text>
          {dividas.map((d) => (
            <View key={d.id} style={[s.item, { backgroundColor: cores.card }]}>
              <View style={{ flex: 1 }}>
                <Text style={[s.itemNome, { color: cores.texto }]}>{d.nome}</Text>
                {d.juros > 0 && <Text style={s.itemJuros}>{d.juros}% ao mês</Text>}
              </View>
              <Text style={[s.itemValor, { color: cores.primario }]}>{formatarMoeda(d.valor)}</Text>
              <TouchableOpacity onPress={() => { setDividaParaExcluir(d); setConfirmarModal(true); }} style={s.btnRemover}>
                <Text style={s.btnRemoverTexto}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      <Modal visible={confirmarModal} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={[s.modalBox, { backgroundColor: cores.card }]}>
            <Text style={[s.modalTitulo, { color: cores.texto }]}>Excluir dívida?</Text>
            <Text style={[s.modalSub, { color: cores.textoSub }]}>Tem certeza que quer excluir "{dividaParaExcluir?.nome}"? Essa ação não pode ser desfeita.</Text>
            <TouchableOpacity style={s.btnExcluirConfirm} onPress={confirmarExclusao}>
              <Text style={s.btnConfirmTexto}>Sim, excluir</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setConfirmarModal(false); setDividaParaExcluir(null); }} style={s.btnCancelar}>
              <Text style={[s.btnCancelarTexto, { color: cores.textoSub }]}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  titulo: { fontSize: 28, fontWeight: "bold", marginTop: 60 },
  subtitulo: { fontSize: 15, marginTop: 6, marginBottom: 24 },
  totalCard: { borderRadius: 16, padding: 20, marginBottom: 24, alignItems: "center" },
  totalLabel: { fontSize: 13 },
  totalValor: { fontSize: 32, fontWeight: "bold", color: "#ff6b6b", marginTop: 4 },
  form: { borderRadius: 16, padding: 20, marginBottom: 24 },
  label: { fontSize: 13, marginBottom: 6, marginTop: 12 },
  input: { borderRadius: 10, padding: 14, fontSize: 15, borderWidth: 1 },
  botao: { borderRadius: 12, padding: 16, alignItems: "center", marginTop: 20 },
  botaoTexto: { color: "#ffffff", fontSize: 15, fontWeight: "bold" },
  lista: { marginBottom: 40 },
  listaTitle: { fontSize: 16, fontWeight: "600", marginBottom: 12 },
  item: { borderRadius: 12, padding: 16, flexDirection: "row", alignItems: "center", marginBottom: 8, gap: 8 },
  itemNome: { fontSize: 15, fontWeight: "500" },
  itemJuros: { fontSize: 12, color: "#ff6b6b", marginTop: 2 },
  itemValor: { fontSize: 15, fontWeight: "bold" },
  btnRemover: { padding: 4 },
  btnRemoverTexto: { color: "#ff4444", fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: "#000000aa", justifyContent: "center", alignItems: "center" },
  modalBox: { borderRadius: 20, padding: 24, margin: 24, width: "85%" },
  modalTitulo: { fontSize: 20, fontWeight: "bold", marginBottom: 8 },
  modalSub: { fontSize: 14, marginBottom: 20, lineHeight: 20 },
  btnExcluirConfirm: { backgroundColor: "#ff4444", borderRadius: 10, padding: 14, alignItems: "center", marginBottom: 10 },
  btnConfirmTexto: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  btnCancelar: { alignItems: "center", padding: 12 },
  btnCancelarTexto: { fontSize: 15 },
});