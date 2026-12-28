import { create } from "zustand";

import { skemaProgres, type ProgresTersimpan } from "@/data/skema";
import { gabungBintang, type PetaBintang } from "@/domain/progres";
import { penyimpananPerangkat } from "@/services/penyimpanan";

const KUNCI = "toanke.progres.v1";

interface KeadaanProgres {
  bintang: PetaBintang;
  kurangiAnimasi: boolean;
  senyap: boolean;
  volumeMusik: number;
  volumeEfek: number;
  karakterAktif: string | null;
  hak: string[];
  muat(): Promise<void>;
  catatBintang(levelId: string, bintang: number): void;
  aturKurangiAnimasi(nilai: boolean): void;
}

function simpan({ bintang, kurangiAnimasi, senyap, volumeMusik, volumeEfek, karakterAktif, hak }: ProgresTersimpan) {
  const data: ProgresTersimpan = { bintang, kurangiAnimasi, senyap, volumeMusik, volumeEfek, karakterAktif, hak };
  penyimpananPerangkat.tulis(KUNCI, JSON.stringify(data)).catch(() => {});
}

/** Progres bermain dan pengaturan, hanya di perangkat ini. Tidak ada akun dan tidak ada data yang dikirim. */
export const useProgres = create<KeadaanProgres>((set, get) => ({
  bintang: {},
  kurangiAnimasi: false,
  senyap: false,
  volumeMusik: 2,
  volumeEfek: 4,
  karakterAktif: null,
  hak: [],
  muat: async () => {
    try {
      const mentah = await penyimpananPerangkat.baca(KUNCI);
      if (!mentah) return;
      const hasil = skemaProgres.safeParse(JSON.parse(mentah));
      if (hasil.success) set(hasil.data);
    } catch {
      // Data rusak: mulai dari awal, permainan tetap bisa dimainkan.
    }
  },
  catatBintang: (levelId, bintang) => {
    set((s) => ({ bintang: gabungBintang(s.bintang, levelId, bintang) }));
    simpan(get());
  },
  aturKurangiAnimasi: (nilai) => {
    set({ kurangiAnimasi: nilai });
    simpan(get());
  },
}));
