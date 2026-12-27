import type { JenisLevel } from "@/domain/tipe";

// Fase 1: baru jenis "ambil" yang bisa dimainkan. Jenis lain ditambahkan di fase berikutnya.
const TERSEDIA: readonly JenisLevel[] = ["ambil"];

export function jenisBisaDimainkan(jenis: JenisLevel): boolean {
  return TERSEDIA.includes(jenis);
}
