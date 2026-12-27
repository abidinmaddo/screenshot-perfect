import type { ViewStyle } from "react-native";

import { hairline, useAppColorScheme, useThemeColors } from "./theme";

/** Kedalaman untuk permukaan yang terangkat: cincin tinta tipis dan bayangan lembut; di mode gelap hanya cincin. */
export function useKedalaman(): ViewStyle {
  const skema = useAppColorScheme();
  const c = useThemeColors();
  if (skema === "dark") return { borderWidth: hairline, borderColor: `${c.foreground}24` };
  return { borderWidth: hairline, borderColor: `${c.foreground}14`, boxShadow: `0px 3px 10px ${c.foreground}1f` };
}
