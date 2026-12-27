export type Bintang = 1 | 2 | 3;

/** Bintang dari jumlah percobaan yang belum pas dalam satu level. Tidak pernah kurang dari 1. */
export function hitungBintang(totalSalah: number): Bintang {
  if (totalSalah <= 0) return 3;
  if (totalSalah <= 2) return 2;
  return 1;
}
