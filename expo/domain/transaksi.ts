import type { Permintaan } from "./tipe";

/** "kosong" (keranjang belum diisi) tidak dihitung sebagai percobaan. */
export type HasilSerah = "pas" | "kurang" | "lebih" | "kosong";

export interface Transaksi {
  permintaan: Permintaan;
  diKeranjang: number;
  /** Berapa kali keranjang diserahkan dengan jumlah yang belum pas. */
  salah: number;
  terpenuhi: boolean;
}

export function mulaiTransaksi(permintaan: Permintaan): Transaksi {
  return { permintaan, diKeranjang: 0, salah: 0, terpenuhi: false };
}

export function ambil(t: Transaksi): Transaksi {
  if (t.terpenuhi || t.diKeranjang >= t.permintaan.tersedia) return t;
  return { ...t, diKeranjang: t.diKeranjang + 1 };
}

export function kembalikan(t: Transaksi): Transaksi {
  if (t.terpenuhi || t.diKeranjang <= 0) return t;
  return { ...t, diKeranjang: t.diKeranjang - 1 };
}

export function serahkan(t: Transaksi): { transaksi: Transaksi; hasil: HasilSerah } {
  if (t.terpenuhi) return { transaksi: t, hasil: "pas" };
  if (t.diKeranjang === 0) return { transaksi: t, hasil: "kosong" };
  if (t.diKeranjang === t.permintaan.jumlah) return { transaksi: { ...t, terpenuhi: true }, hasil: "pas" };
  return {
    transaksi: { ...t, salah: t.salah + 1 },
    hasil: t.diKeranjang < t.permintaan.jumlah ? "kurang" : "lebih",
  };
}
