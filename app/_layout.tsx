import { Ionicons } from "@expo/vector-icons";
import { Tabs, useRouter, useSegments } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { supabase } from "./supabase";
import { TemaProvider } from "./tema";

function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const segments = useSegments();
  const [loading, setLoading] = useState(true);
  const [logado, setLogado] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setLogado(!!session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setLogado(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (loading) return;
    const emLogin = segments[0] === "login";
    if (!logado && !emLogin) {
      router.replace("/login");
    } else if (logado && emLogin) {
      router.replace("/");
    }
  }, [logado, loading, segments]);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: "#0f0f1a", alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color="#6C63FF" />
      </View>
    );
  }

  return <>{children}</>;
}

export default function Layout() {
  return (
    <TemaProvider>
      <AuthGuard>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              backgroundColor: "#0f0f1a",
              borderTopColor: "#1a1a2e",
              borderTopWidth: 1,
              height: 70,
              paddingBottom: 10,
              paddingTop: 6,
            },
            tabBarActiveTintColor: "#6C63FF",
            tabBarInactiveTintColor: "#555",
            tabBarLabelStyle: { fontSize: 10, fontWeight: "600" },
          }}
        >
          <Tabs.Screen name="index" options={{ title: "Início", tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} /> }} />
          <Tabs.Screen name="dividas" options={{ title: "Dívidas", tabBarIcon: ({ color, size }) => <Ionicons name="card" size={size} color={color} /> }} />
          <Tabs.Screen name="metas" options={{ title: "Metas", tabBarIcon: ({ color, size }) => <Ionicons name="trophy" size={size} color={color} /> }} />
          <Tabs.Screen name="financas" options={{ title: "Finanças", tabBarIcon: ({ color, size }) => <Ionicons name="wallet" size={size} color={color} /> }} />
          <Tabs.Screen name="graficos" options={{ title: "Gráficos", tabBarIcon: ({ color, size }) => <Ionicons name="bar-chart" size={size} color={color} /> }} />
          <Tabs.Screen name="plano" options={{ title: "Plano", tabBarIcon: ({ color, size }) => <Ionicons name="list" size={size} color={color} /> }} />
          <Tabs.Screen name="chat" options={{ title: "IA", tabBarIcon: ({ color, size }) => <Ionicons name="chatbubble-ellipses" size={size} color={color} /> }} />
          <Tabs.Screen name="config" options={{ title: "Config", tabBarIcon: ({ color, size }) => <Ionicons name="settings" size={size} color={color} /> }} />
          <Tabs.Screen name="login" options={{ href: null, tabBarStyle: { display: "none" } }} />
        </Tabs>
      </AuthGuard>
    </TemaProvider>
  );
}