import { z } from "zod";

export const skemaBarang = z.object({
  id: z.string().min(1),
  nama: z.string().min(1),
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
    level: z.array(skemaLevel).max(12),
  })
  .refine((k) => k.angkaMin <= k.angkaMaks, { message: "angkaMin harus tidak lebih besar dari angkaMaks" });

export const skemaProgres = z.object({
  bintang: z.record(z.string(), z.number().int().min(1).max(3)),
  kurangiAnimasi: z.boolean(),
});

export type ProgresTersimpan = z.infer<typeof skemaProgres>;
