import { Image } from "expo-image";
import { ScrollView, Text, View } from "react-native";

import { useBantalanTab } from "@/lib/bantalan";
import { gambarKiko } from "@/lib/gambar";
import { readable } from "@/lib/layout";

/** Pembeli: karakter. Fase 1 baru berisi Kiko; karakter lain menyusul di Fase 2. */
export default function LayarPembeli() {
  const bantalan = useBantalanTab();
  return (
    <View className="flex-1 bg-background">
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[bantalan, readable]}>
        <Text accessibilityRole="header" className="px-margin font-angka text-[34px] leading-[42px] text-foreground">
          Pembeli
        </Text>
        <View className="items-center gap-item px-margin pt-group">
          <Image source={gambarKiko} style={{ width: 260, height: 260 }} contentFit="contain" accessibilityLabel="Kiko si kelinci" />
          <Text className="font-angka text-[48px] leading-[58px] text-foreground">Kiko</Text>
          <Text className="text-center font-teks text-[20px] leading-[28px] text-muted-foreground">
            Halo! Aku Kiko, penjual sayur.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
