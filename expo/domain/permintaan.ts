import { buatAcak, bulatAcak } from "./prng";
import type { Level, Permintaan } from "./tipe";

/**
 * Daftar permintaan pembeli untuk satu level, deterministik dari benih level.
 * Dua permintaan berurutan tidak pernah meminta jumlah yang sama (bila rentangnya lebih dari satu angka).
 */
export function buatPermintaan(level: Level): Permintaan[] {
  const acak = buatAcak(level.benih);
  const rentang = level.angkaMaks - level.angkaMin + 1;
  const hasil: Permintaan[] = [];
  let sebelumnya = 0;
  for (let i = 0; i < level.jumlahTransaksi; i++) {
    const barangId = level.barang[bulatAcak(acak, 0, level.barang.length - 1)];
    let jumlah = bulatAcak(acak, level.angkaMin, level.angkaMaks);
    if (jumlah === sebelumnya && rentang > 1) {
      jumlah = level.angkaMin + ((jumlah - level.angkaMin + 1) % rentang);
    }
    const tersedia = Math.min(jumlah + bulatAcak(acak, 1, 2), level.angkaMaks + 1);
    hasil.push({ barangId, jumlah, tersedia });
    sebelumnya = jumlah;
  }
  return hasil;
}
