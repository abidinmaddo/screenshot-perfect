import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";

import { useKedalaman } from "@/lib/kedalaman";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

import { TombolPegas } from "./TombolPegas";

/** Tombol kembali besar di kiri atas. */
export function TombolKembali({ label = "Kembali" }: { label?: string }) {
  const router = useRouter();
  const c = useThemeColors();
  const kedalaman = useKedalaman();
  return (
    <TombolPegas
      accessibilityLabel={label}
      onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
      kelasIsi="h-[64px] w-[64px] items-center justify-center rounded-full bg-card"
      gayaIsi={kedalaman}
    >
      <SymbolView {...symbolProps("chevron.left")} size={36} tintColor={c.foreground} />
    </TombolPegas>
  );
}
