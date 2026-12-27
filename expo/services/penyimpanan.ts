import AsyncStorage from "@react-native-async-storage/async-storage";

/** Penyimpanan kunci-nilai di perangkat. Di balik interface agar bisa diganti (mis. expo-sqlite) dan di-mock. */
export interface Penyimpanan {
  baca(kunci: string): Promise<string | null>;
  tulis(kunci: string, nilai: string): Promise<void>;
}

export const penyimpananPerangkat: Penyimpanan = {
  baca: (kunci) => AsyncStorage.getItem(kunci),
  tulis: (kunci, nilai) => AsyncStorage.setItem(kunci, nilai),
};

export function penyimpananMemori(): Penyimpanan {
  const isi = new Map<string, string>();
  return {
    baca: async (kunci) => isi.get(kunci) ?? null,
    tulis: async (kunci, nilai) => {
      isi.set(kunci, nilai);
    },
  };
}
