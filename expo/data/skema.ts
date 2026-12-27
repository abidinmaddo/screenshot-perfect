import { z } from "zod";

export const skemaBarang = z.object({
  id: z.string().min(1),
  nama: z.string().min(1),
  kawasanId: z.string().min(1),
});

export const skemaKarakter = z.object({
  id: z.string().regex(/^[a-z]+$/),
  nama: z.string().min(1),
  peran: z.string().min(1),
  sapaan: z.string().min(1),
  kawasanId: z.string().min(1),
  bawaan: z.boolean(),
});

export const skemaJenisLevel = z.enum(["ambil", "cocokkan", "bandingkan", "urutkan", "bonus", "bos"]);

export const skemaLevel = z.object({
  id: z.string().min(1),
  nomor: z.number().int().min(1).max(12),
  jenis: skemaJenisLevel,
  benih: z.number().int().nonnegative(),
  jumlahTransaksi: z.number().int().min(1).max(10),
  barang: z.array(z.string().min(1)).min(1),
});

export const skemaKawasan = z
  .object({
    id: z.string().min(1),
    nomor: z.number().int().min(1).max(5),
    nama: z.string().min(1),
    angkaMin: z.number().int().min(1).max(20),
    angkaMaks: z.number().int().min(1).max(20),
    tuanRumah: z.string().min(1),
    level: z.array(skemaLevel).max(12),
  })
  .refine((k) => k.angkaMin <= k.angkaMaks, { message: "angkaMin harus tidak lebih besar dari angkaMaks" });

export const skemaProgres = z.object({
  bintang: z.record(z.string(), z.number().int().min(1).max(3)),
  kurangiAnimasi: z.boolean(),
  // Ditambahkan setelah versi pertama: nilai bawaan menjaga data lama tetap terbaca.
  senyap: z.boolean().default(false),
  /** Volume 0–4 (0 = mati). */
  volumeMusik: z.number().int().min(0).max(4).default(2),
  volumeEfek: z.number().int().min(0).max(4).default(4),
  karakterAktif: z.string().nullable().default(null),
  /** ID produk yang sudah dibeli; diverifikasi ulang ke toko saat aplikasi dibuka. */
  hak: z.array(z.string()).default([]),
});

export type ProgresTersimpan = z.infer<typeof skemaProgres>;
