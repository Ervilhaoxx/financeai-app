import { StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import { useTema } from "./tema";

export default function Config() {
  const { tema, toggleTema, cores } = useTema();

  return (
    <View style={[s.container, { backgroundColor: cores.bg }]}>
      <View style={s.header}>
        <Text style={[s.titulo, { color: cores.texto }]}>⚙️ Configurações</Text>
        <Text style={[s.subtitulo, { color: cores.textoSub }]}>Personalize seu app</Text>
      </View>

      {/* Tema */}
      <View style={[s.secao, { backgroundColor: cores.card, borderColor: cores.borda }]}>
        <Text style={[s.secaoTitulo, { color: cores.textoSub }]}>APARÊNCIA</Text>

        <View style={[s.item, { borderBottomColor: cores.borda }]}>
          <View style={s.itemInfo}>
            <Text style={s.itemEmoji}>🌙</Text>
            <View>
              <Text style={[s.itemNome, { color: cores.texto }]}>Modo escuro</Text>
              <Text style={[s.itemDesc, { color: cores.textoSub }]}>
                {tema === "dark" ? "Ativado" : "Desativado"}
              </Text>
            </View>
          </View>
          <Switch
            value={tema === "dark"}
            onValueChange={toggleTema}
            trackColor={{ false: "#ccc", true: "#6C63FF" }}
            thumbColor={tema === "dark" ? "#fff" : "#fff"}
          />
        </View>

        <View style={s.item}>
          <View style={s.itemInfo}>
            <Text style={s.itemEmoji}>{tema === "dark" ? "☀️" : "🌙"}</Text>
            <View>
              <Text style={[s.itemNome, { color: cores.texto }]}>
                {tema === "dark" ? "Mudar para claro" : "Mudar para escuro"}
              </Text>
              <Text style={[s.itemDesc, { color: cores.textoSub }]}>
                Toque para alternar o tema
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[s.btnTema, { backgroundColor: cores.primario }]}
            onPress={toggleTema}
          >
            <Text style={s.btnTemaTexto}>Alternar</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Preview */}
      <View style={[s.secao, { backgroundColor: cores.card, borderColor: cores.borda }]}>
        <Text style={[s.secaoTitulo, { color: cores.textoSub }]}>PREVIEW DO TEMA</Text>
        <View style={[s.preview, { backgroundColor: cores.bg, borderColor: cores.borda }]}>
          <View style={[s.previewCard, { backgroundColor: cores.card2 }]}>
            <Text style={[s.previewTexto, { color: cores.texto }]}>💰 Saldo</Text>
            <Text style={[s.previewValor, { color: cores.primario }]}>R$ 1.500,00</Text>
          </View>
          <View style={[s.previewCard, { backgroundColor: cores.card2 }]}>
            <Text style={[s.previewTexto, { color: cores.texto }]}>📊 Gastos</Text>
            <Text style={[s.previewValor, { color: "#FF6B6B" }]}>R$ 900,00</Text>
          </View>
        </View>
      </View>

      {/* Sobre */}
      <View style={[s.secao, { backgroundColor: cores.card, borderColor: cores.borda }]}>
        <Text style={[s.secaoTitulo, { color: cores.textoSub }]}>SOBRE</Text>
        <View style={s.item}>
          <View style={s.itemInfo}>
            <Text style={s.itemEmoji}>💜</Text>
            <View>
              <Text style={[s.itemNome, { color: cores.texto }]}>FinanceAI</Text>
              <Text style={[s.itemDesc, { color: cores.textoSub }]}>Versão 1.0.0</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 20 },
  titulo: { fontSize: 28, fontWeight: "bold" },
  subtitulo: { fontSize: 14, marginTop: 4 },
  secao: { marginHorizontal: 16, marginBottom: 16, borderRadius: 16, padding: 16, borderWidth: 1 },
  secaoTitulo: { fontSize: 11, fontWeight: "700", letterSpacing: 1.5, marginBottom: 12, textTransform: "uppercase" },
  item: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1 },
  itemInfo: { flexDirection: "row", alignItems: "center", gap: 12 },
  itemEmoji: { fontSize: 24 },
  itemNome: { fontSize: 15, fontWeight: "500" },
  itemDesc: { fontSize: 12, marginTop: 2 },
  btnTema: { borderRadius: 10, paddingVertical: 8, paddingHorizontal: 16 },
  btnTemaTexto: { color: "#fff", fontWeight: "bold", fontSize: 14 },
  preview: { borderRadius: 12, padding: 12, flexDirection: "row", gap: 10, borderWidth: 1 },
  previewCard: { flex: 1, borderRadius: 8, padding: 10 },
  previewTexto: { fontSize: 12, marginBottom: 4 },
  previewValor: { fontSize: 16, fontWeight: "bold" },
});