import { SymbolView } from "expo-symbols";
import { ScrollView, Text, View } from "react-native";

import { BarisBintang } from "@/components/ui/BarisBintang";
import { ambilKawasan } from "@/data/repositori";
import { totalBintang } from "@/domain/progres";
import { useProgres } from "@/features/progres/store";
import { useBantalanTab } from "@/lib/bantalan";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

/** Hadiah: bintang yang sudah dikumpulkan. */
export default function LayarHadiah() {
  const bantalan = useBantalanTab();
  const c = useThemeColors();
  const bintang = useProgres((s) => s.bintang);
  const total = totalBintang(bintang);
  const pasar = ambilKawasan("pasar-pagi");

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[bantalan, readable]}>
        <Text accessibilityRole="header" className="px-margin font-angka text-[34px] leading-[42px] text-foreground">
          Hadiah
        </Text>
        <View className="items-center px-margin pt-group" accessible accessibilityLabel={`${total} bintang terkumpul`}>
          <View className="flex-row items-center gap-item">
            <SymbolView {...symbolProps("star.fill")} size={72} tintColor={c.star} />
            <Text className="font-angka text-[96px] leading-[116px] text-foreground" maxFontSizeMultiplier={1.3}>
              {total}
            </Text>
          </View>
          <Text className="font-teks text-[20px] leading-[28px] text-muted-foreground">bintang terkumpul</Text>
        </View>

        <Text className="px-margin pt-pause font-judul text-[22px] leading-[30px] text-foreground">{pasar?.nama}</Text>
        <View className="px-margin pt-item">
          {(pasar?.level ?? []).map((level, i) => (
            <View key={level.id}>
              {i > 0 ? <View className="h-hairline bg-border" /> : null}
              <View className="min-h-[64px] flex-row items-center justify-between">
                <Text className="font-teks text-[20px] leading-[28px] text-foreground">Level {level.nomor}</Text>
                <BarisBintang jumlah={bintang[level.id] ?? 0} ukuran={28} />
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
