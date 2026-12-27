import { type Bintang, hitungBintang } from "./bintang";
import { buatAcak, bulatAcak } from "./prng";
import type { Level } from "./tipe";

/** Soal pilihan untuk tiga jenis level: mencocokkan, membandingkan, dan menyusun. */
export type Soal =
  | { jenis: "cocokkan"; barangId: string; /** Angka yang ditampilkan. */ jawaban: number; /** Jumlah barang di tiap kartu. */ pilihan: number[] }
  | { jenis: "bandingkan"; barangId: string; pilihan: [number, number]; tanya: "banyak" | "sedikit" }
  | { jenis: "urutkan"; barangId: string; /** Diketuk dari yang paling sedikit. */ pilihan: number[] };

function acakBarang(acak: () => number, level: Level): string {
  return level.barang[bulatAcak(acak, 0, level.barang.length - 1)];
}

/** `banyak` angka berbeda di rentang level. */
function angkaBerbeda(acak: () => number, level: Level, banyak: number): number[] {
  const hasil: number[] = [];
  const rentang = level.angkaMaks - level.angkaMin + 1;
  while (hasil.length < Math.min(banyak, rentang)) {
    let n = bulatAcak(acak, level.angkaMin, level.angkaMaks);
    while (hasil.includes(n)) n = level.angkaMin + ((n - level.angkaMin + 1) % rentang);
    hasil.push(n);
  }
  return hasil;
}

function kocok<T>(acak: () => number, daftar: T[]): T[] {
  const hasil = [...daftar];
  for (let i = hasil.length - 1; i > 0; i--) {
    const j = bulatAcak(acak, 0, i);
    [hasil[i], hasil[j]] = [hasil[j], hasil[i]];
  }
  return hasil;
}

/** Daftar soal satu level, deterministik dari benih level. Hanya untuk jenis cocokkan, bandingkan, dan urutkan. */
export function buatSoal(level: Level): Soal[] {
  const acak = buatAcak(level.benih);
  const hasil: Soal[] = [];
  for (let i = 0; i < level.jumlahTransaksi; i++) {
    const barangId = acakBarang(acak, level);
    if (level.jenis === "cocokkan") {
      const pilihan = angkaBerbeda(acak, level, 3);
      hasil.push({ jenis: "cocokkan", barangId, jawaban: pilihan[bulatAcak(acak, 0, pilihan.length - 1)], pilihan });
    } else if (level.jenis === "bandingkan") {
      const [a, b] = angkaBerbeda(acak, level, 2);
      hasil.push({ jenis: "bandingkan", barangId, pilihan: [a, b], tanya: acak() < 0.5 ? "banyak" : "sedikit" });
    } else if (level.jenis === "urutkan") {
      let pilihan = kocok(acak, angkaBerbeda(acak, level, 3));
      // Jangan sajikan yang sudah tersusun: anak harus benar-benar memilih.
      if (pilihan.every((n, k) => k === 0 || pilihan[k - 1] < n)) pilihan = [...pilihan].reverse();
      hasil.push({ jenis: "urutkan", barangId, pilihan });
    } else {
      throw new Error(`Level ${level.id} berjenis ${level.jenis}, bukan soal pilihan`);
    }
  }
  return hasil;
}

export interface SesiSoal {
  daftar: Soal[];
  indeks: number;
  /** Indeks pilihan yang sudah benar di soal ini (urutkan: beberapa; lainnya: satu). */
  terpilih: number[];
  totalSalah: number;
  /** Soal saat ini sudah terjawab benar. */
  terjawab: boolean;
  selesai: boolean;
}

export function mulaiSesiSoal(level: Level): SesiSoal {
  return { daftar: buatSoal(level), indeks: 0, terpilih: [], totalSalah: 0, terjawab: false, selesai: false };
}

/** Apakah pilihan ke-`i` benar untuk keadaan soal saat ini. */
export function pilihanBenar(soal: Soal, terpilih: number[], i: number): boolean {
  if (terpilih.includes(i)) return false;
  const nilai = soal.pilihan[i];
  if (soal.jenis === "cocokkan") return nilai === soal.jawaban;
  if (soal.jenis === "bandingkan") {
    const lain = soal.pilihan[i === 0 ? 1 : 0];
    return soal.tanya === "banyak" ? nilai > lain : nilai < lain;
  }
  const sisa = soal.pilihan.filter((_, k) => !terpilih.includes(k));
  return nilai === Math.min(...sisa);
}

/** Anak mengetuk pilihan ke-`i`. Salah tidak menghukum: hanya dicatat sebagai percobaan. */
export function jawab(s: SesiSoal, i: number): { sesi: SesiSoal; benar: boolean } {
  if (s.selesai || s.terjawab) return { sesi: s, benar: false };
  const soal = s.daftar[s.indeks];
  if (i < 0 || i >= soal.pilihan.length || s.terpilih.includes(i)) return { sesi: s, benar: false };
  if (!pilihanBenar(soal, s.terpilih, i)) return { sesi: { ...s, totalSalah: s.totalSalah + 1 }, benar: false };
  const terpilih = [...s.terpilih, i];
  const terjawab = soal.jenis === "urutkan" ? terpilih.length === soal.pilihan.length : true;
  return { sesi: { ...s, terpilih, terjawab }, benar: true };
}

export function soalBerikutnya(s: SesiSoal): SesiSoal {
  if (s.selesai || !s.terjawab) return s;
  const indeks = s.indeks + 1;
  if (indeks >= s.daftar.length) return { ...s, selesai: true };
  return { ...s, indeks, terpilih: [], terjawab: false };
}

export function bintangSesiSoal(s: SesiSoal): Bintang {
  return hitungBintang(s.totalSalah);
}
