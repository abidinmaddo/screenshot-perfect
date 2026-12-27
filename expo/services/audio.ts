/** Suara angka, sapaan, dan efek. Di balik interface agar bisa di-mock. */
export interface Audio {
  /** Membacakan kalimat, misalnya "tiga apel". */
  ucapkan(teks: string): void;
  efek(nama: "pop" | "berhasil" | "belum-pas"): void;
}

// PLACEHOLDER (Fase 1): belum ada rekaman suara. Rekaman Bahasa Indonesia dan expo-audio menyusul di Fase 6;
// sampai saat itu kalimat hanya tampil sebagai teks dan diumumkan ke pembaca layar.
export const audio: Audio = {
  ucapkan: () => {},
  efek: () => {},
};
