import { Image } from "expo-image";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BarisBintang } from "@/components/ui/BarisBintang";
import { TombolKembali } from "@/components/ui/TombolKembali";
import { TombolPegas } from "@/components/ui/TombolPegas";
import { ambilKawasan } from "@/data/repositori";
import { levelTerbuka } from "@/domain/progres";
import { jenisBisaDimainkan } from "@/features/level/jenis";
import { useProgres } from "@/features/progres/store";
import { gambarKawasan } from "@/lib/gambar";
import { useKedalaman } from "@/lib/kedalaman";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

/** Satu toko: pilih level. */
export default function LayarKawasan() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const kedalaman = useKedalaman();
  const bintang = useProgres((s) => s.bintang);
  const kawasan = ambilKawasan(id);
  if (!kawasan) return <Redirect href="/" />;

  const belumAda = kawasan.level.filter((l) => !jenisBisaDimainkan(l.jenis)).map((l) => l.nomor);

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={[
          { paddingTop: insets.top, paddingBottom: insets.bottom + space.group },
          readable,
        ]}
      >
        <View className="flex-row px-stack">
          <TombolKembali label="Kembali ke peta" />
        </View>
        <View className="items-center px-margin">
          <Image source={gambarKawasan[kawasan.id]} style={{ width: 200, height: 200 }} contentFit="contain" />
          <Text accessibilityRole="header" className="font-angka text-[40px] leading-[50px] text-foreground">
            {kawasan.nama}
          </Text>
        </View>

        <View className="flex-row flex-wrap justify-center gap-inset px-margin pt-group">
          {kawasan.level.map((level, i) => {
            const sebelumnya = i > 0 ? bintang[kawasan.level[i - 1].id] : undefined;
            const terbuka = jenisBisaDimainkan(level.jenis) && levelTerbuka(level.nomor, sebelumnya);
            const didapat = bintang[level.id] ?? 0;
            return (
              <TombolPegas
                key={level.id}
                disabled={!terbuka}
                accessibilityLabel={
                  terbuka ? `Level ${level.nomor}, ${didapat} dari 3 bintang` : `Level ${level.nomor}, terkunci`
                }
                onPress={() => router.push(`/level/${level.id}`)}
                kelasIsi={
                  terbuka
                    ? "h-[136px] w-[104px] items-center justify-center gap-stack rounded-card bg-card"
                    : "h-[136px] w-[104px] items-center justify-center gap-stack rounded-card bg-muted"
                }
                gayaIsi={terbuka ? kedalaman : undefined}
              >
                {terbuka ? (
                  <Text className="font-angka text-[56px] leading-[68px] text-foreground" maxFontSizeMultiplier={1.2}>
                    {level.nomor}
                  </Text>
                ) : (
                  <View className="h-[68px] items-center justify-center">
                    <SymbolView {...symbolProps("lock.fill")} size={40} tintColor={c.mutedForeground} />
                  </View>
                )}
                <BarisBintang jumlah={didapat} ukuran={22} />
              </TombolPegas>
            );
          })}
        </View>

        {belumAda.length > 0 ? (
          <Text className="px-margin pt-group text-center font-teks text-[20px] leading-[28px] text-muted-foreground">
            Level {belumAda.join(" dan ")} segera hadir.
          </Text>
        ) : null}
      </ScrollView>
    </View>
  );
}
