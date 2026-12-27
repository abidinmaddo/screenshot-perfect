import { bulatAcak } from "./prng";

const KATA = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"];

export interface SoalGerbang {
  a: number;
  b: number;
  /** Ditulis dengan kata agar anak yang baru mengenal angka tidak bisa menebaknya. */
  teks: string;
  jawaban: number;
}

/** Soal perkalian acak 3–9. Tidak mengulang soal sebelumnya. */
export function buatSoalGerbang(acak: () => number, sebelumnya?: SoalGerbang): SoalGerbang {
  let a = bulatAcak(acak, 3, 9);
  const b = bulatAcak(acak, 3, 9);
  if (sebelumnya && sebelumnya.a === a && sebelumnya.b === b) a = a === 9 ? 3 : a + 1;
  return { a, b, teks: `Berapa ${KATA[a]} kali ${KATA[b]}?`, jawaban: a * b };
}

export function periksaGerbang(soal: SoalGerbang, masukan: string): boolean {
  return /^\d{1,3}$/.test(masukan) && Number(masukan) === soal.jawaban;
}

/** Keypad: paling banyak 3 digit, tanpa nol di depan. */
export function tambahDigit(masukan: string, digit: string): string {
  if (!/^\d$/.test(digit) || masukan.length >= 3) return masukan;
  if (masukan === "" && digit === "0") return masukan;
  return masukan + digit;
}
