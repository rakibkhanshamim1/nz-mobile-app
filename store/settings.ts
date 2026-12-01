import { create } from "zustand";
import { persist } from "zustand/middleware";
import { storage } from "./persist";

export type ThemeMode = "system" | "light" | "dark";

interface SettingsState {
  onboarded: boolean;
  theme: ThemeMode;
  finishOnboarding: () => void;
  setTheme: (theme: ThemeMode) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      onboarded: false,
      theme: "system",
      finishOnboarding: () => set({ onboarded: true }),
      setTheme: (theme) => set({ theme }),
    }),
    { name: "nz-settings", storage },
  ),
);
