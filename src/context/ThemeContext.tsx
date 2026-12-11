import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { ColorSchemeName, useColorScheme } from "react-native";

const THEME_PREFERENCE_KEY = "breakroom_theme_preference";
export type ThemePreference = "system" | "light" | "dark";

const lightColors = {
  canvas: "#F8F5EF", surface: "#FFFFFF", surfaceSoft: "#F1EDE5", navy: "#26383A", navyMuted: "#657276", teal: "#167D7F", tealSoft: "#DDEFEA", mint: "#E5B85C", green: "#4E8A70", greenSoft: "#DDEEE4", violet: "#A95D4D", violetSoft: "#FBE7E0", amber: "#B87836", amberSoft: "#F7E7CB", text: "#26383A", muted: "#697477", border: "#E4DCD0", danger: "#B84942",
  onAccent: "#FFFFFF",
  hero: "#26383A",
  heroAccent: "#E8937A",
};

const darkColors = {
  canvas: "#172325", surface: "#223236", surfaceSoft: "#2C3B3E", navy: "#F4F0E8", navyMuted: "#C5D0CE", teal: "#76D0C4", tealSoft: "#1F514D", mint: "#D5A46A", green: "#A0D0AF", greenSoft: "#244C3B", violet: "#D9A9C2", violetSoft: "#553C4A", amber: "#E3B36E", amberSoft: "#59482B", text: "#F4F0E8", muted: "#B9C4C2", border: "#3E5354", danger: "#FF9A90", onAccent: "#162527", hero: "#1D2B2E", heroAccent: "#79573D",
};

export type AppTheme = typeof lightColors;

type ThemeContextValue = {
  isDark: boolean;
  colors: AppTheme;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => Promise<void>;
};

const ThemeContext = createContext<ThemeContextValue>({
  isDark: false,
  colors: lightColors,
  preference: "system",
  setPreference: async () => undefined,
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme: ColorSchemeName = useColorScheme();
  const [preference, setCurrentPreference] = useState<ThemePreference>("system");

  useEffect(() => {
    AsyncStorage.getItem(THEME_PREFERENCE_KEY).then((saved) => {
      if (saved === "system" || saved === "light" || saved === "dark") setCurrentPreference(saved);
    });
  }, []);

  const isDark = preference === "dark" || (preference === "system" && systemScheme === "dark");
  const value = useMemo<ThemeContextValue>(() => ({
    isDark,
    colors: isDark ? darkColors : lightColors,
    preference,
    setPreference: async (nextPreference) => {
      setCurrentPreference(nextPreference);
      await AsyncStorage.setItem(THEME_PREFERENCE_KEY, nextPreference);
    },
  }), [isDark, preference]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
