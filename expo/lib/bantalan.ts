import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

import { space } from "./theme";

/** Bantalan atas dan bawah untuk scroll view pertama di layar tab. iOS mengatur inset bilah tabnya sendiri. */
export function useBantalanTab() {
  const insets = useSafeAreaInsets();
  const bawah = useTabBarClearance();
  return {
    paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + space.inset,
    paddingBottom: bawah + space.group,
  };
}
