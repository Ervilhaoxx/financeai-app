import { createContext, ReactNode, useContext, useState } from "react";

type Tema = "dark" | "light";

type TemaContextType = {
  tema: Tema;
  toggleTema: () => void;
  cores: typeof DARK;
};

export const DARK = {
  bg: "#0f0f1a",
  card: "#1a1a2e",
  card2: "#2a2a3e",
  texto: "#ffffff",
  textoSub: "#888888",
  borda: "#2a2a3e",
  primario: "#6C63FF",
};

export const LIGHT = {
  bg: "#f0f0f8",
  card: "#ffffff",
  card2: "#e8e8f0",
  texto: "#111111",
  textoSub: "#555555",
  borda: "#ddddee",
  primario: "#6C63FF",
};

const TemaContext = createContext<TemaContextType>({
  tema: "dark",
  toggleTema: () => {},
  cores: DARK,
});

export function TemaProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>("dark");
  const toggleTema = () => setTema(t => t === "dark" ? "light" : "dark");
  const cores = tema === "dark" ? DARK : LIGHT;
  return (
    <TemaContext.Provider value={{ tema, toggleTema, cores }}>
      {children}
    </TemaContext.Provider>
  );
}

export function useTema() {
  return useContext(TemaContext);
}