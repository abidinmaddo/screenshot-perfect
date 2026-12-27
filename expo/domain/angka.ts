const SATUAN = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"];

/** Angka 1–20 dalam kata Bahasa Indonesia, untuk dibacakan. */
export function terbilang(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 20) throw new RangeError(`Angka di luar 1–20: ${n}`);
  if (n < 10) return SATUAN[n];
  if (n === 10) return "sepuluh";
  if (n === 11) return "sebelas";
  if (n < 20) return `${SATUAN[n - 10]} belas`;
  return "dua puluh";
}

/** Kalimat yang muncul dan dibacakan saat transaksi selesai, misalnya "tiga apel". */
export function ucapanTransaksi(jumlah: number, namaBarang: string): string {
  return `${terbilang(jumlah)} ${namaBarang}`;
}
