import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { supabase } from "./supabase";

export default function Dividas() {
  const [nome, setNome] = useState("");
  const [valor, setValor] = useState("");
  const [juros, setJuros] = useState("");
  const [dividas, setDividas] = useState<any[]>([]);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    carregarDividas();
  }, []);

  async function carregarDividas() {
    const { data } = await supabase.from("dividas").select("*").order("created_at", { ascending: false });
    if (data) setDividas(data);
  }

  async function adicionarDivida() {
    if (!nome || !valor) return;
    setCarregando(true);
    const { error } = await supabase.from("dividas").insert({
      nome,
      valor: parseFloat(valor),
      juros: parseFloat(juros) || 0,
    });
    if (!error) {
      setNome("");
      setValor("");
      setJuros("");
      carregarDividas();
    }
    setCarregando(false);
  }

  async function removerDivida(id: number) {
    await supabase.from("dividas").delete().eq("id", id);
    carregarDividas();
  }

  const total = dividas.reduce((acc, d) => acc + d.valor, 0);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.titulo}>Minhas Dívidas</Text>
      <Text style={styles.subtitulo}>Cadastre tudo para montar seu plano</Text>

      {total > 0 && (
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total em dívidas</Text>
          <Text style={styles.totalValor}>
            R$ {total.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
          </Text>
        </View>
      )}

      <View style={styles.form}>
        <Text style={styles.label}>Nome da dívida</Text>
        <TextInput style={styles.input} placeholder="Ex: Cartão Nubank..." placeholderTextColor="#555577" value={nome} onChangeText={setNome} />
        <Text style={styles.label}>Valor total (R$)</Text>
        <TextInput style={styles.input} placeholder="0,00" placeholderTextColor="#555577" keyboardType="numeric" value={valor} onChangeText={setValor} />
        <Text style={styles.label}>Juros ao mês (%) — opcional</Text>
        <TextInput style={styles.input} placeholder="Ex: 12" placeholderTextColor="#555577" keyboardType="numeric" value={juros} onChangeText={setJuros} />
        <TouchableOpacity style={styles.botao} onPress={adicionarDivida} disabled={carregando}>
          <Text style={styles.botaoTexto}>{carregando ? "Salvando..." : "+ Adicionar dívida"}</Text>
        </TouchableOpacity>
      </View>

      {dividas.length > 0 && (
        <View style={styles.lista}>
          <Text style={styles.listaTitle}>Dívidas cadastradas</Text>
          {dividas.map((d) => (
            <View key={d.id} style={styles.item}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemNome}>{d.nome}</Text>
                {d.juros > 0 && <Text style={styles.itemJuros}>{d.juros}% ao mês</Text>}
              </View>
              <Text style={styles.itemValor}>R$ {d.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</Text>
              <TouchableOpacity onPress={() => removerDivida(d.id)} style={styles.btnRemover}>
                <Text style={styles.btnRemoverTexto}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f0f1a", padding: 24 },
  titulo: { fontSize: 28, fontWeight: "bold", color: "#ffffff", marginTop: 60 },
  subtitulo: { fontSize: 15, color: "#8888aa", marginTop: 6, marginBottom: 24 },
  totalCard: { backgroundColor: "#1a1a2e", borderRadius: 16, padding: 20, marginBottom: 24, alignItems: "center" },
  totalLabel: { fontSize: 13, color: "#8888aa" },
  totalValor: { fontSize: 32, fontWeight: "bold", color: "#ff6b6b", marginTop: 4 },
  form: { backgroundColor: "#1a1a2e", borderRadius: 16, padding: 20, marginBottom: 24 },
  label: { fontSize: 13, color: "#8888aa", marginBottom: 6, marginTop: 12 },
  input: { backgroundColor: "#0f0f1a", borderRadius: 10, padding: 14, color: "#ffffff", fontSize: 15, borderWidth: 1, borderColor: "#2a2a3e" },
  botao: { backgroundColor: "#6c63ff", borderRadius: 12, padding: 16, alignItems: "center", marginTop: 20 },
  botaoTexto: { color: "#ffffff", fontSize: 15, fontWeight: "bold" },
  lista: { marginBottom: 40 },
  listaTitle: { fontSize: 16, fontWeight: "600", color: "#ffffff", marginBottom: 12 },
  item: { backgroundColor: "#1a1a2e", borderRadius: 12, padding: 16, flexDirection: "row", alignItems: "center", marginBottom: 8, gap: 8 },
  itemNome: { fontSize: 15, color: "#ffffff", fontWeight: "500" },
  itemJuros: { fontSize: 12, color: "#ff6b6b", marginTop: 2 },
  itemValor: { fontSize: 15, fontWeight: "bold", color: "#6c63ff" },
  btnRemover: { padding: 4 },
  btnRemoverTexto: { color: "#555577", fontSize: 16 },
});