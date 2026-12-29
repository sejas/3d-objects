import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  InitialConfig,
  FullNameConfig,
  ViewMode,
  BackgroundMode,
} from "../types";

interface DesignState {
  // Design data
  name: string;
  initial: InitialConfig;
  fullName: FullNameConfig;

  // View settings
  viewMode: ViewMode;
  backgroundMode: BackgroundMode;

  // Actions
  setName: (name: string) => void;
  setInitial: (config: Partial<InitialConfig>) => void;
  setFullName: (config: Partial<FullNameConfig>) => void;
  setViewMode: (mode: ViewMode) => void;
  setBackgroundMode: (mode: BackgroundMode) => void;
  resetToDefaults: () => void;
}

const DEFAULT_INITIAL: InitialConfig = {
  letter: "A",
  fontFamily: "Playfair Display",
  height: 150,
  thickness: 4, // 4mm z-depth for initial
};

const DEFAULT_FULL_NAME: FullNameConfig = {
  text: "Andrea",
  fontFamily: "Great Vibes",
  height: 40,
  thickness: 10, // 10mm z-depth for full name
  offsetX: 0,
  offsetY: 0,
  skipFirstLetter: false,
};

const DEFAULT_STATE = {
  name: "Andrea",
  initial: DEFAULT_INITIAL,
  fullName: DEFAULT_FULL_NAME,
  viewMode: "assembled" as ViewMode,
  backgroundMode: "light" as BackgroundMode,
};

export const useDesignStore = create<DesignState>()(
  persist(
    (set) => ({
      ...DEFAULT_STATE,

      setName: (name: string) => {
        const firstLetter = name.charAt(0).toUpperCase();
        set((state) => ({
          name,
          initial: { ...state.initial, letter: firstLetter || "A" },
          fullName: { ...state.fullName, text: name },
        }));
      },

      setInitial: (config: Partial<InitialConfig>) =>
        set((state) => ({
          initial: { ...state.initial, ...config },
        })),

      setFullName: (config: Partial<FullNameConfig>) =>
        set((state) => ({
          fullName: { ...state.fullName, ...config },
        })),

      setViewMode: (viewMode: ViewMode) => set({ viewMode }),

      setBackgroundMode: (backgroundMode: BackgroundMode) =>
        set({ backgroundMode }),

      resetToDefaults: () => set(DEFAULT_STATE),
    }),
    {
      name: "3d-name-designer-storage",
      partialize: (state) => ({
        name: state.name,
        initial: state.initial,
        fullName: state.fullName,
        viewMode: state.viewMode,
        backgroundMode: state.backgroundMode,
      }),
    },
  ),
);
