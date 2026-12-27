import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#fff3c4",
    foreground: "#4a1f1a",
    card: "#fffdf5",
    cardForeground: "#4a1f1a",
    primary: "#d63a45",
    primaryForeground: "#ffffff",
    secondary: "#ffd9d6",
    secondaryForeground: "#4a1f1a",
    muted: "#fae4a0",
    mutedForeground: "#7a4a40",
    destructive: "#b3261e",
    destructiveForeground: "#ffffff",
    border: "#ebd79a",
    input: "#fae4a0",
    star: "#c88400",
  },
  dark: {
    background: "#2b1714",
    foreground: "#fff1d6",
    card: "#3a211d",
    cardForeground: "#fff1d6",
    primary: "#ff8a8a",
    primaryForeground: "#3a0d10",
    secondary: "#57302b",
    secondaryForeground: "#fff1d6",
    muted: "#47281f",
    mutedForeground: "#d9b8a6",
    destructive: "#ff6b60",
    destructiveForeground: "#2b0000",
    border: "#5a3a33",
    input: "#47281f",
    star: "#ffd34d",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
