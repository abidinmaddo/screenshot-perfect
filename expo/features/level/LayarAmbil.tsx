import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, ScrollView, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BarisBintang } from "@/components/ui/BarisBintang";
import { TombolKembali } from "@/components/ui/TombolKembali";
import { TombolPegas } from "@/components/ui/TombolPegas";
import { ambilBarang as dataBarang } from "@/data/repositori";
import { terbilang, ucapanTransaksi } from "@/domain/angka";
import {
  ambilBarang,
  bintangSesi,
  kembalikanBarang,
  mulaiSesi,
  serahkanKeranjang,
  transaksiBerikutnya,
} from "@/domain/sesi";
import type { Level } from "@/domain/tipe";
import { useProgres } from "@/features/progres/store";
import { gambarBarang, gambarKeranjang, gambarKiko } from "@/lib/gambar";
import { useGerakTenang } from "@/lib/gerak";
import { useKedalaman } from "@/lib/kedalaman";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import { audio } from "@/services/audio";
import { haptik } from "@/services/haptik";

type Rasa = "diam" | "pas" | "belum";

const JEDA_RAYAKAN = 1700;

/** Level jenis "ambil": pembeli meminta sejumlah barang, anak mengambilnya dari rak ke keranjang. */
export function LayarAmbil({ level }: { level: Level }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const c = useThemeColors();
  const kedalaman = useKedalaman();
  const tenang = useGerakTenang();
  const catatBintang = useProgres((s) => s.catatBintang);

  const [sesi, setSesi] = useState(() => mulaiSesi(level));
  // Urutan slot rak yang sudah diambil; yang terakhir diambil dikembalikan lebih dulu.
  const [diambil, setDiambil] = useState<number[]>([]);
  const [rasa, setRasa] = useState<Rasa>("diam");
  const jeda = useRef<ReturnType<typeof setTimeout> | null>(null);

  const goyang = useSharedValue(0);
  const lompat = useSharedValue(0);
  const denyut = useSharedValue(1);
  const gayaGoyang = useAnimatedStyle(() => ({ transform: [{ translateX: goyang.value }] }));
  const gayaLompat = useAnimatedStyle(() => ({ transform: [{ translateY: lompat.value }] }));
  const gayaDenyut = useAnimatedStyle(() => ({ transform: [{ scale: denyut.value }] }));

  useEffect(
    () => () => {
      if (jeda.current) clearTimeout(jeda.current);
    },
    [],
  );

  const { permintaan, diKeranjang } = sesi.transaksi;
  const barang = dataBarang(permintaan.barangId);
  const gambar = gambarBarang[barang.id];
  const merayakan = rasa === "pas";

  const berdenyut = () => {
    if (tenang) return;
    denyut.value = withSequence(withTiming(1.18, { duration: 90 }), withSpring(1, { dampingRatio: 0.7, duration: 320 }));
  };

  const ketukBarang = (slot: number) => {
    if (merayakan || diambil.includes(slot)) return;
    setSesi(ambilBarang(sesi));
    setDiambil([...diambil, slot]);
    setRasa("diam");
    haptik.ketuk();
    audio.efek("pop");
    berdenyut();
  };

  const kembalikanSatu = () => {
    if (merayakan || diambil.length === 0) return;
    setSesi(kembalikanBarang(sesi));
    setDiambil(diambil.slice(0, -1));
    setRasa("diam");
    haptik.letakkan();
    berdenyut();
  };

  const serahkan = () => {
    if (merayakan) return;
    const { sesi: berikut, hasil } = serahkanKeranjang(sesi);
    setSesi(berikut);

    if (hasil === "pas") {
      const kalimat = ucapanTransaksi(permintaan.jumlah, barang.nama);
      setRasa("pas");
      haptik.berhasil();
      audio.efek("berhasil");
      audio.ucapkan(kalimat);
      AccessibilityInfo.announceForAccessibility(kalimat);
      if (!tenang) {
        lompat.value = withSequence(withTiming(-20, { duration: 140 }), withSpring(0, { dampingRatio: 0.6, duration: 520 }));
      }
      jeda.current = setTimeout(() => {
        const lanjut = transaksiBerikutnya(berikut);
        if (lanjut.selesai) catatBintang(level.id, bintangSesi(lanjut));
        setSesi(lanjut);
        setDiambil([]);
        setRasa("diam");
      }, JEDA_RAYAKAN);
      return;
    }

    // Belum pas: tidak ada hukuman, keranjang tetap seperti semula.
    if (hasil !== "kosong") {
      setRasa("belum");
      audio.efek("belum-pas");
      AccessibilityInfo.announceForAccessibility("Belum pas, coba lagi ya");
    }
    if (!tenang) {
      goyang.value = withSequence(
        withTiming(-10, { duration: 60 }),
        withTiming(10, { duration: 70 }),
        withTiming(-6, { duration: 60 }),
        withSpring(0, { dampingRatio: 1, duration: 240 }),
      );
    }
  };

  const mainLagi = () => {
    setSesi(mulaiSesi(level));
    setDiambil([]);
    setRasa("diam");
  };

  if (sesi.selesai) {
    const bintang = bintangSesi(sesi);
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <View className="flex-1 items-center justify-center gap-group px-margin">
          <Image source={gambarKiko} style={{ width: 220, height: 220 }} contentFit="contain" accessibilityLabel="Kiko senang" />
          <BarisBintang jumlah={bintang} ukuran={72} muncul />
          <Text accessibilityRole="header" className="font-angka text-[48px] leading-[58px] text-foreground">
            Hebat!
          </Text>
          <View className="flex-row gap-inset">
            <TombolPegas
              accessibilityLabel="Main lagi"
              onPress={mainLagi}
              kelasIsi="h-[96px] w-[96px] items-center justify-center rounded-full bg-secondary"
            >
              <SymbolView {...symbolProps("arrow.clockwise")} size={44} tintColor={c.secondaryForeground} />
            </TombolPegas>
            <TombolPegas
              accessibilityLabel="Kembali ke toko"
              onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
              kelasIsi="h-[96px] w-[96px] items-center justify-center rounded-full bg-primary"
              gayaIsi={kedalaman}
            >
              <SymbolView {...symbolProps("storefront.fill")} size={44} tintColor={c.primaryForeground} />
            </TombolPegas>
          </View>
        </View>
      </View>
    );
  }

  const jumlahTitik = Math.max(permintaan.jumlah, diKeranjang);

  return (
    <View className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-stack" style={{ paddingTop: insets.top }}>
        <TombolKembali label="Kembali ke toko" />
        <View
          className="flex-row items-center gap-stack"
          accessible
          accessibilityLabel={`Pembeli ${sesi.indeks + 1} dari ${sesi.daftar.length}`}
        >
          {sesi.daftar.map((_, i) => (
            <SymbolView
              key={i}
              {...symbolProps(i < sesi.indeks || (i === sesi.indeks && merayakan) ? "checkmark.circle.fill" : "circle")}
              size={i === sesi.indeks ? 32 : 24}
              tintColor={i <= sesi.indeks ? c.primary : c.mutedForeground}
            />
          ))}
        </View>
        <View className="w-[96px]" />
      </View>

      <ScrollView
        contentContainerStyle={[
          { flexGrow: 1, paddingHorizontal: space.margin, paddingBottom: insets.bottom + space.inset, gap: space.inset },
          readable,
        ]}
      >
        {/* Kartu harga: angka besar, gambar barang, dan titik hitung yang terisi satu per satu. */}
        <Animated.View style={gayaGoyang}>
          <View className="flex-row items-center gap-item rounded-hero bg-card p-inset" style={kedalaman}>
            <Animated.View style={gayaLompat}>
              <Image source={gambarKiko} style={{ width: 104, height: 104 }} contentFit="contain" accessibilityLabel="Kiko" />
            </Animated.View>
            <View className="flex-1 items-center gap-stack">
              <View
                className="flex-row items-center gap-item"
                accessible
                accessibilityLabel={`Kiko minta ${terbilang(permintaan.jumlah)} ${barang.nama}`}
              >
                <Text className="font-angka text-[96px] leading-[116px] text-foreground" maxFontSizeMultiplier={1.2}>
                  {permintaan.jumlah}
                </Text>
                <Image source={gambar} style={{ width: 72, height: 72 }} contentFit="contain" />
              </View>
              <View
                className="flex-row flex-wrap justify-center gap-stack"
                accessible
                accessibilityLabel={`${diKeranjang} dari ${permintaan.jumlah} di keranjang`}
              >
                {Array.from({ length: jumlahTitik }, (_, i) => {
                  if (i >= permintaan.jumlah) {
                    return (
                      <View key={i} className="h-[28px] w-[28px] items-center justify-center rounded-full bg-secondary">
                        <SymbolView {...symbolProps("xmark")} size={18} tintColor={c.secondaryForeground} />
                      </View>
                    );
                  }
                  return i < diKeranjang ? (
                    <View key={i} className="h-[28px] w-[28px] rounded-full bg-primary" />
                  ) : (
                    <View key={i} className="h-[28px] w-[28px] rounded-full border-2 border-muted-foreground" />
                  );
                })}
              </View>
              <View className="min-h-[36px] justify-center">
                {rasa === "pas" ? (
                  <Text className="text-center font-judul text-[28px] leading-[36px] text-foreground">
                    {ucapanTransaksi(permintaan.jumlah, barang.nama)}
                  </Text>
                ) : rasa === "belum" ? (
                  <Text className="text-center font-teks text-[20px] leading-[28px] text-muted-foreground">
                    Belum pas, coba lagi ya
                  </Text>
                ) : null}
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Rak: sekali ketuk memindahkan satu barang ke keranjang. */}
        <View className="flex-row flex-wrap justify-center gap-inset">
          {Array.from({ length: permintaan.tersedia }, (_, slot) => {
            const sudah = diambil.includes(slot);
            return (
              <TombolPegas
                key={`${sesi.indeks}-${slot}`}
                disabled={sudah || merayakan}
                accessibilityLabel={sudah ? `${barang.nama}, sudah di keranjang` : `Ambil ${barang.nama}`}
                onPress={() => ketukBarang(slot)}
                kelasIsi="h-[96px] w-[96px] items-center justify-center rounded-card bg-muted"
              >
                {sudah ? null : <Image source={gambar} style={{ width: 76, height: 76 }} contentFit="contain" />}
              </TombolPegas>
            );
          })}
        </View>

        {/* Keranjang (ketuk untuk mengembalikan satu) dan tombol serahkan. */}
        <View className="flex-row items-center gap-inset" style={{ marginTop: "auto" }}>
          <TombolPegas
            penuh
            className="flex-1 items-stretch"
            disabled={diKeranjang === 0 || merayakan}
            accessibilityLabel={`Keranjang berisi ${diKeranjang} ${barang.nama}. Ketuk untuk mengembalikan satu.`}
            onPress={kembalikanSatu}
            kelasIsi="min-h-[128px] flex-row items-center gap-stack rounded-hero bg-card px-inset py-stack"
            gayaIsi={kedalaman}
          >
            <Image source={gambarKeranjang} style={{ width: 72, height: 72 }} contentFit="contain" />
            <View className="flex-1 flex-row flex-wrap gap-inline">
              {diambil.map((slot) => (
                <Image key={slot} source={gambar} style={{ width: 30, height: 30 }} contentFit="contain" />
              ))}
            </View>
            <Animated.View style={gayaDenyut}>
              <Text className="font-angka text-[56px] leading-[68px] text-foreground" maxFontSizeMultiplier={1.2}>
                {diKeranjang}
              </Text>
            </Animated.View>
          </TombolPegas>
          <TombolPegas
            accessibilityLabel="Serahkan keranjang ke Kiko"
            disabled={merayakan}
            onPress={serahkan}
            kelasIsi="h-[96px] w-[96px] items-center justify-center rounded-full bg-primary"
            gayaIsi={kedalaman}
          >
            <SymbolView {...symbolProps("checkmark")} size={52} tintColor={c.primaryForeground} />
          </TombolPegas>
        </View>
      </ScrollView>
    </View>
  );
}
