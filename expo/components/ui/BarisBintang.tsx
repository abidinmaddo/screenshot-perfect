import { SymbolView } from "expo-symbols";
import { View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";

import { useGerakTenang } from "@/lib/gerak";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/** Tiga bintang: terisi untuk yang didapat, garis luar untuk yang belum (bentuk, bukan hanya warna). */
export function BarisBintang({ jumlah, ukuran = 24, muncul = false }: { jumlah: number; ukuran?: number; muncul?: boolean }) {
  const c = useThemeColors();
  const tenang = useGerakTenang();
  return (
    <View
      className="flex-row items-center gap-inline"
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${jumlah} dari 3 bintang`}
    >
      {[0, 1, 2].map((i) => {
        const dapat = i < jumlah;
        return (
          <Animated.View key={i} entering={muncul && dapat && !tenang ? ZoomIn.delay(200 + i * 220) : undefined}>
            <SymbolView
              {...symbolProps(dapat ? "star.fill" : "star")}
              size={ukuran}
              tintColor={dapat ? c.star : c.mutedForeground}
            />
          </Animated.View>
        );
      })}
    </View>
  );
}
