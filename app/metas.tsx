import { useEffect, useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { supabase } from "./supabase";
import { useTema } from "./tema";

type Meta = { id: number; nome: string; valor: number; atual: number; created_at: string };

function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function mascaraValor(texto: string): { display: string; numero: number } {
  const apenas = texto.replace(/\D/g, "");
  const numero = parseFloat(apenas) / 100 || 0;
  const display = numero.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  return { display, numero };
}

export default function Metas() {
  const { cores } = useTema();
  const [metas, setMetas] = useState<Meta[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [depositModal, setDepositModal] = useState(false);
  const [confirmarModal, setConfirmarModal] = useState(false);
  const [metaSelecionada, setMetaSelecionada] = useState<Meta | null>(null);
  const [metaParaExcluir, setMetaParaExcluir] = useState<Meta | null>(null);
  const [nome, setNome] = useState("");
  const [valorDisplay, setValorDisplay] = useState("R$ 0,00");
  const [valorNumero, setValorNumero] = useState(0);
  const [depositoDisplay, setDepositoDisplay] = useState("R$ 0,00");
  const [depositoNumero, setDepositoNumero] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => { carregarMetas(); }, []);

  async function carregarMetas() {
    const { data, error } = await supabase.from("metas").select("*").order("created_at", { ascending: false });
    if (!error && data) setMetas(data);
  }

  async function salvarMeta() {
    if (!nome.trim() || valorNumero <= 0) return;
    setLoading(true);
    const { error } = await supabase.from("metas").insert({ nome: nome.trim(), valor: valorNumero, atual: 0 });
    setLoading(false);
    if (!error) { setNome(""); setValorDisplay("R$ 0,00"); setValorNumero(0); setModalVisible(false); carregarMetas(); }
  }

  async function adicionarDeposito() {
    if (depositoNumero <= 0 || !metaSelecionada) return;
    const novoAtual = metaSelecionada.atual + depositoNumero;
    const { error } = await supabase.from("metas").update({ atual: novoAtual }).eq("id", metaSelecionada.id);
    if (!error) { setDepositoDisplay("R$ 0,00"); setDepositoNumero(0); setDepositModal(false); setMetaSelecionada(null); carregarMetas(); }
  }

  async function confirmarExclusao() {
    if (!metaParaExcluir) return;
    await supabase.from("metas").delete().eq("id", metaParaExcluir.id);
    setConfirmarModal(false); setMetaParaExcluir(null); carregarMetas();
  }

  const totalMetas = metas.reduce((s, m) => s + m.valor, 0);
  const totalAcumulado = metas.reduce((s, m) => s + m.atual, 0);
  const progressoGeral = totalMetas > 0 ? (totalAcumulado / totalMetas) * 100 : 0;

  return (
    <View style={[s.container, { backgroundColor: cores.bg }]}>
      <View style={s.header}>
        <Text style={[s.titulo, { color: cores.texto }]}>🎯 Minhas Metas</Text>
        <Text style={[s.subtitulo, { color: cores.textoSub }]}>Conquiste seus objetivos financeiros</Text>
      </View>

      {metas.length > 0 && (
        <View style={[s.resumoCard, { backgroundColor: cores.card, borderColor: cores.primario + "33" }]}>
          <Text style={[s.resumoTitulo, { color: cores.textoSub }]}>Progresso Geral</Text>
          <View style={[s.barraContainer, { backgroundColor: cores.card2 }]}>
            <View style={[s.barraPreenchida, { width: `${Math.min(progressoGeral, 100)}%` }]} />
          </View>
          <View style={s.resumoRow}>
            <Text style={[s.resumoValor, { color: cores.primario }]}>{formatarMoeda(totalAcumulado)}</Text>
            <Text style={[s.resumoMeta, { color: cores.textoSub }]}>de {formatarMoeda(totalMetas)}</Text>
          </View>
        </View>
      )}

      <ScrollView style={s.lista} contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {metas.length === 0 ? (
          <View style={s.vazio}>
            <Text style={{ fontSize: 56, marginBottom: 12 }}>🎯</Text>
            <Text style={[s.vazioTexto, { color: cores.texto }]}>Nenhuma meta ainda</Text>
            <Text style={[s.vazioSub, { color: cores.textoSub }]}>Crie sua primeira meta financeira!</Text>
          </View>
        ) : (
          metas.map((meta) => {
            const progresso = meta.valor > 0 ? (meta.atual / meta.valor) * 100 : 0;
            const concluida = progresso >= 100;
            return (
              <View key={meta.id} style={[s.card, { backgroundColor: cores.card, borderColor: concluida ? "#00e67844" : cores.borda }]}>
                <View style={s.cardHeader}>
                  <Text style={[s.metaNome, { color: cores.texto }]}>{concluida ? "✅" : "🎯"} {meta.nome}</Text>
                  <TouchableOpacity onPress={() => { setMetaParaExcluir(meta); setConfirmarModal(true); }}>
                    <Text style={s.btnExcluir}>✕</Text>
                  </TouchableOpacity>
                </View>
                <View style={[s.barraContainer, { backgroundColor: cores.card2 }]}>
                  <View style={[s.barraPreenchida, { width: `${Math.min(progresso, 100)}%`, backgroundColor: concluida ? "#00e678" : cores.primario }]} />
                </View>
                <View style={s.cardValores}>
                  <Text style={[s.valorAtual, { color: cores.primario }]}>{formatarMoeda(meta.atual)}</Text>
                  <Text style={[s.porcento, { color: cores.textoSub }]}>{Math.min(progresso, 100).toFixed(0)}%</Text>
                  <Text style={[s.valorTotal, { color: cores.textoSub }]}>{formatarMoeda(meta.valor)}</Text>
                </View>
                {!concluida ? (
                  <TouchableOpacity style={[s.btnDepositar, { borderColor: cores.primario + "55", backgroundColor: cores.primario + "22" }]}
                    onPress={() => { setMetaSelecionada(meta); setDepositModal(true); }}>
                    <Text style={[s.btnDepositarTexto, { color: cores.primario }]}>+ Adicionar valor</Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={s.concluidoTexto}>🎉 Meta concluída!</Text>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      <TouchableOpacity style={[s.fab, { backgroundColor: cores.primario }]} onPress={() => setModalVisible(true)}>
        <Text style={s.fabTexto}>+ Nova Meta</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={s.modalOverlay}>
          <View style={[s.modalBox, { backgroundColor: cores.card }]}>
            <Text style={[s.modalTitulo, { color: cores.texto }]}>Nova Meta</Text>
            <TextInput style={[s.input, { backgroundColor: cores.bg, color: cores.texto, borderColor: cores.borda }]}
              placeholder="Ex: Viagem, reserva, iPhone..." placeholderTextColor={cores.textoSub} value={nome} onChangeText={setNome} />
            <TextInput style={[s.input, { backgroundColor: cores.bg, color: cores.texto, borderColor: cores.borda }]}
              placeholder="R$ 0,00" placeholderTextColor={cores.textoSub} keyboardType="numeric" value={valorDisplay}
              onChangeText={(t) => { const { display, numero } = mascaraValor(t); setValorDisplay(display); setValorNumero(numero); }} />
            <TouchableOpacity style={[s.btnSalvar, { backgroundColor: cores.primario }]} onPress={salvarMeta} disabled={loading}>
              <Text style={s.btnSalvarTexto}>{loading ? "Salvando..." : "Criar Meta"}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setModalVisible(false)} style={s.btnCancelar}>
              <Text style={[s.btnCancelarTexto, { color: cores.textoSub }]}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={depositModal} transparent animationType="slide">
        <View style={s.modalOverlay}>
          <View style={[s.modalBox, { backgroundColor: cores.card }]}>
            <Text style={[s.modalTitulo, { color: cores.texto }]}>Adicionar valor a: {metaSelecionada?.nome}</Text>
            <TextInput style={[s.input, { backgroundColor: cores.bg, color: cores.texto, borderColor: cores.borda }]}
              placeholder="R$ 0,00" placeholderTextColor={cores.textoSub} keyboardType="numeric" value={depositoDisplay}
              onChangeText={(t) => { const { display, numero } = mascaraValor(t); setDepositoDisplay(display); setDepositoNumero(numero); }} />
            <TouchableOpacity style={[s.btnSalvar, { backgroundColor: cores.primario }]} onPress={adicionarDeposito}>
              <Text style={s.btnSalvarTexto}>Confirmar</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setDepositModal(false)} style={s.btnCancelar}>
              <Text style={[s.btnCancelarTexto, { color: cores.textoSub }]}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal visible={confirmarModal} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={[s.modalBoxCentro, { backgroundColor: cores.card }]}>
            <Text style={[s.modalTitulo, { color: cores.texto }]}>Excluir meta?</Text>
            <Text style={[s.modalSub, { color: cores.textoSub }]}>Tem certeza que quer excluir "{metaParaExcluir?.nome}"? Essa ação não pode ser desfeita.</Text>
            <TouchableOpacity style={s.btnExcluirConfirm} onPress={confirmarExclusao}>
              <Text style={s.btnSalvarTexto}>Sim, excluir</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setConfirmarModal(false); setMetaParaExcluir(null); }} style={s.btnCancelar}>
              <Text style={[s.btnCancelarTexto, { color: cores.textoSub }]}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 16 },
  titulo: { fontSize: 28, fontWeight: "bold" },
  subtitulo: { fontSize: 14, marginTop: 4 },
  resumoCard: { margin: 16, borderRadius: 16, padding: 16, borderWidth: 1 },
  resumoTitulo: { fontSize: 13, marginBottom: 8 },
  barraContainer: { height: 8, borderRadius: 4, overflow: "hidden", marginBottom: 8 },
  barraPreenchida: { height: 8, backgroundColor: "#6C63FF", borderRadius: 4 },
  resumoRow: { flexDirection: "row", justifyContent: "space-between" },
  resumoValor: { fontWeight: "bold", fontSize: 16 },
  resumoMeta: { fontSize: 14 },
  lista: { flex: 1, paddingHorizontal: 16 },
  vazio: { alignItems: "center", paddingTop: 80 },
  vazioTexto: { fontSize: 18, fontWeight: "bold" },
  vazioSub: { fontSize: 14, marginTop: 6 },
  card: { borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  metaNome: { fontSize: 16, fontWeight: "bold", flex: 1 },
  btnExcluir: { color: "#ff4444", fontSize: 18, paddingLeft: 8 },
  cardValores: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  valorAtual: { fontWeight: "bold", fontSize: 14 },
  porcento: { fontSize: 14 },
  valorTotal: { fontSize: 14 },
  btnDepositar: { marginTop: 12, borderRadius: 8, paddingVertical: 8, alignItems: "center", borderWidth: 1 },
  btnDepositarTexto: { fontWeight: "bold", fontSize: 14 },
  concluidoTexto: { color: "#00e678", textAlign: "center", marginTop: 10, fontWeight: "bold" },
  fab: { position: "absolute", bottom: 24, right: 24, borderRadius: 28, paddingVertical: 14, paddingHorizontal: 24, elevation: 6 },
  fabTexto: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: "#000000aa", justifyContent: "flex-end" },
  modalBox: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalBoxCentro: { borderRadius: 20, padding: 24, margin: 24, marginTop: "auto", marginBottom: "auto" },
  modalTitulo: { fontSize: 20, fontWeight: "bold", marginBottom: 8 },
  modalSub: { fontSize: 14, marginBottom: 20, lineHeight: 20 },
  input: { borderRadius: 10, padding: 14, fontSize: 15, marginBottom: 12, borderWidth: 1 },
  btnSalvar: { borderRadius: 10, padding: 14, alignItems: "center", marginBottom: 10 },
  btnExcluirConfirm: { backgroundColor: "#ff4444", borderRadius: 10, padding: 14, alignItems: "center", marginBottom: 10 },
  btnSalvarTexto: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  btnCancelar: { alignItems: "center", padding: 12 },
  btnCancelarTexto: { fontSize: 15 },
});