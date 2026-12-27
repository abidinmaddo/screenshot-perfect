import { type Bintang, hitungBintang } from "./bintang";
import { buatPermintaan } from "./permintaan";
import type { Level } from "./tipe";
import { ambil, type HasilSerah, kembalikan, mulaiTransaksi, serahkan, type Transaksi } from "./transaksi";
import type { Permintaan } from "./tipe";

/** Satu kali main level jenis "ambil": beberapa pembeli berturut-turut. */
export interface SesiLevel {
  daftar: Permintaan[];
  indeks: number;
  transaksi: Transaksi;
  totalSalah: number;
  selesai: boolean;
}

export function mulaiSesi(level: Level): SesiLevel {
  const daftar = buatPermintaan(level);
  return { daftar, indeks: 0, transaksi: mulaiTransaksi(daftar[0]), totalSalah: 0, selesai: false };
}

export function ambilBarang(s: SesiLevel): SesiLevel {
  return s.selesai ? s : { ...s, transaksi: ambil(s.transaksi) };
}

export function kembalikanBarang(s: SesiLevel): SesiLevel {
  return s.selesai ? s : { ...s, transaksi: kembalikan(s.transaksi) };
}

export function serahkanKeranjang(s: SesiLevel): { sesi: SesiLevel; hasil: HasilSerah } {
  if (s.selesai) return { sesi: s, hasil: "pas" };
  const { transaksi, hasil } = serahkan(s.transaksi);
  const tambahSalah = hasil === "kurang" || hasil === "lebih" ? 1 : 0;
  return { sesi: { ...s, transaksi, totalSalah: s.totalSalah + tambahSalah }, hasil };
}

/** Setelah transaksi terpenuhi: pembeli berikutnya, atau level selesai. */
export function transaksiBerikutnya(s: SesiLevel): SesiLevel {
  if (s.selesai || !s.transaksi.terpenuhi) return s;
  const indeks = s.indeks + 1;
  if (indeks >= s.daftar.length) return { ...s, selesai: true };
  return { ...s, indeks, transaksi: mulaiTransaksi(s.daftar[indeks]) };
}

export function bintangSesi(s: SesiLevel): Bintang {
  return hitungBintang(s.totalSalah);
}
