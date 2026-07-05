import { create } from "zustand";
import { getTheme, setTheme as persistTheme } from "../lib/session";

interface ThemeState {
  theme: "light" | "dark";
  toggle: () => void;
  set: (t: "light" | "dark") => void;
}

function applyToDom(theme: "light" | "dark") {
  document.documentElement.classList.toggle("dark", theme === "dark");
}

const initial = getTheme();
applyToDom(initial);

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: initial,
  toggle: () => {
    const next = get().theme === "dark" ? "light" : "dark";
    persistTheme(next);
    applyToDom(next);
    set({ theme: next });
  },
  set: (t) => {
    persistTheme(t);
    applyToDom(t);
    set({ theme: t });
  },
}));
