import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { ScrollView, Text, useWindowDimensions, View } from "react-native";

import { TombolPegas } from "@/components/ui/TombolPegas";
import { daftarKawasan } from "@/data/repositori";
import { totalBintang } from "@/domain/progres";
import { useProgres } from "@/features/progres/store";
import { useBantalanTab } from "@/lib/bantalan";
import { gambarKawasan, gambarKiko } from "@/lib/gambar";
import { useKedalaman } from "@/lib/kedalaman";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

/** Peta: jalan kota yang digeser ke samping, dengan toko yang bisa dimasuki. */
export default function LayarPeta() {
  const router = useRouter();
  const c = useThemeColors();
  const bantalan = useBantalanTab();
  const kedalaman = useKedalaman();
  const { width } = useWindowDimensions();
  const bintang = useProgres((s) => s.bintang);
  const total = totalBintang(bintang);
  const lebarToko = Math.min(width - 96, 340);
  const kawasan = daftarKawasan();

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={bantalan}>
        <View className="flex-row items-center justify-between px-margin">
          <Text accessibilityRole="header" className="font-angka text-[28px] leading-[36px] text-foreground">
            Toko Angka Kecil
          </Text>
          <View className="flex-row items-center gap-inline" accessible accessibilityLabel={`${total} bintang terkumpul`}>
            <SymbolView {...symbolProps("star.fill")} size={28} tintColor={c.star} />
            <Text className="font-angka text-[28px] leading-[36px] text-foreground">{total}</Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: space.margin,
            paddingTop: space.group,
            gap: space.inset,
            alignItems: "flex-end",
          }}
        >
          {kawasan.map((k) => {
            const gambar = gambarKawasan[k.id];
            const didapat = k.level.reduce((n, l) => n + (bintang[l.id] ?? 0), 0);
            if (gambar && k.level.length > 0) {
              return (
                <TombolPegas
                  key={k.id}
                  accessibilityLabel={`${k.nama}, toko terbuka. Ketuk untuk masuk.`}
                  onPress={() => router.push(`/kawasan/${k.id}`)}
                  kelasIsi="items-center gap-item"
                >
                  <Image source={gambar} style={{ width: lebarToko, height: lebarToko }} contentFit="contain" />
                  <View
                    className="min-h-[64px] flex-row items-center gap-item rounded-full bg-card py-stack pl-stack pr-margin"
                    style={kedalaman}
                  >
                    <View className="h-[48px] w-[48px] items-center justify-center rounded-full bg-primary">
                      <Text className="font-angka text-[28px] leading-[36px] text-primary-foreground">{k.nomor}</Text>
                    </View>
                    <Text className="font-judul text-[24px] leading-[32px] text-foreground">{k.nama}</Text>
                    <View className="flex-row items-center gap-inline">
                      <SymbolView {...symbolProps("star.fill")} size={22} tintColor={c.star} />
                      <Text className="font-judul text-[20px] leading-[28px] text-muted-foreground">{didapat}</Text>
                    </View>
                  </View>
                </TombolPegas>
              );
            }
            return (
              <View
                key={k.id}
                accessible
                accessibilityLabel={`${k.nama}, terkunci. Terbuka setelah bermain.`}
                className="h-[220px] w-[200px] items-center justify-center gap-item rounded-hero bg-muted"
              >
                <SymbolView {...symbolProps("lock.fill")} size={56} tintColor={c.mutedForeground} />
                <Text className="text-center font-judul text-[22px] leading-[30px] text-muted-foreground">{k.nama}</Text>
              </View>
            );
          })}
        </ScrollView>

        <View className="mt-item h-[16px] bg-muted" />
        <View className="flex-row items-end gap-item px-margin pt-inset">
          <Image source={gambarKiko} style={{ width: 132, height: 132 }} contentFit="contain" accessibilityLabel="Kiko si kelinci" />
          <View className="mb-group flex-1 rounded-card bg-card p-inset" style={kedalaman}>
            <Text className="font-teks text-[20px] leading-[28px] text-foreground">Halo! Ayo ke toko!</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
