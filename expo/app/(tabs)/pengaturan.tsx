import { ScrollView, Text, View } from "react-native";

import { Toggle } from "@/components/native";
import { useProgres } from "@/features/progres/store";
import { useBantalanTab } from "@/lib/bantalan";
import { readable } from "@/lib/layout";

/** Pengaturan. Area Orang Tua (di balik gerbang orang tua) menyusul di Fase 4. */
export default function LayarPengaturan() {
  const bantalan = useBantalanTab();
  const kurangiAnimasi = useProgres((s) => s.kurangiAnimasi);
  const aturKurangiAnimasi = useProgres((s) => s.aturKurangiAnimasi);

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[bantalan, readable]}>
        <Text accessibilityRole="header" className="px-margin font-angka text-[34px] leading-[42px] text-foreground">
          Pengaturan
        </Text>
        <View className="mx-margin mt-group min-h-[96px] justify-center rounded-card bg-card px-inset">
          <Toggle
            label="Kurangi Animasi"
            detail="Gerakan dibuat lebih tenang."
            value={kurangiAnimasi}
            onChange={aturKurangiAnimasi}
          />
        </View>
      </ScrollView>
    </View>
  );
}
