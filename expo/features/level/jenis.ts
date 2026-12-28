import type { JenisLevel } from "@/domain/tipe";

// Baru jenis "ambil" yang punya layar permainan. Aturan jenis lain sudah ada di domain/soal.ts; layarnya menyusul.
const TERSEDIA: readonly JenisLevel[] = ["ambil"];

export function jenisBisaDimainkan(jenis: JenisLevel): boolean {
  return TERSEDIA.includes(jenis);
}
