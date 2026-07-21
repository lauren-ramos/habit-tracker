import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_THEME_KEY, THEMES, type ThemeColors, type ThemeKey } from '@/constants/theme';

type ThemeState = {
  themeKey: ThemeKey;
  setThemeKey: (key: ThemeKey) => void;
};

const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      themeKey: DEFAULT_THEME_KEY,
      setThemeKey: (key) => set({ themeKey: key }),
    }),
    { name: 'habitquest-theme', storage: createJSONStorage(() => AsyncStorage) }
  )
);

export function useThemeKey(): ThemeKey {
  return useThemeStore((s) => s.themeKey);
}

export function useSetTheme(): (key: ThemeKey) => void {
  return useThemeStore((s) => s.setThemeKey);
}

export function useThemeColors(): ThemeColors {
  return useThemeStore((s) => THEMES[s.themeKey].colors);
}

/**
 * Rebuilds a component's styles when the active theme changes. `factory` should call
 * `StyleSheet.create` itself so the object literal keeps its contextual RN style typing.
 */
export function useThemedStyles<T extends StyleSheet.NamedStyles<T>>(factory: (colors: ThemeColors) => T): T {
  const colors = useThemeColors();
  return useMemo(() => factory(colors), [colors, factory]);
}
