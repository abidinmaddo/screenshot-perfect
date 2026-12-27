// Model inti permainan. TypeScript murni: tidak boleh mengimpor React Native, Expo, atau Zod.

export type JenisLevel = "ambil" | "cocokkan" | "bandingkan" | "urutkan" | "bonus" | "bos";

export interface Barang {
  id: string;
  nama: string;
  kawasanId: string;
}

export interface Karakter {
  id: string;
  nama: string;
  /** Peran singkat, misalnya "kelinci penjual sayur". */
  peran: string;
  /** Sapaan singkat yang dibacakan. */
  sapaan: string;
  kawasanId: string;
  /** Karakter bawaan selalu terbuka; yang lain dibuka orang tua lewat pembelian sekali. */
  bawaan: boolean;
}

export interface Level {
  id: string;
  kawasanId: string;
  nomor: number;
  jenis: JenisLevel;
  /** Benih PRNG: level yang sama selalu menghasilkan permintaan yang sama. */
  benih: number;
  angkaMin: number;
  angkaMaks: number;
  jumlahTransaksi: number;
  barang: string[];
}

export interface Kawasan {
  id: string;
  nomor: number;
  nama: string;
  angkaMin: number;
  angkaMaks: number;
  /** Karakter bawaan yang menjaga toko ini. */
  tuanRumah: string;
  level: Level[];
}

export interface Permintaan {
  barangId: string;
  /** Jumlah yang diminta pembeli. */
  jumlah: number;
  /** Jumlah barang di rak; selalu lebih banyak dari yang diminta. */
  tersedia: number;
}
