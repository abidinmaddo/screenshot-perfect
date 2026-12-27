import type { Barang, Kawasan, Level } from "../domain/tipe";
import barangMentah from "./barang.json";
import kawasanMentah from "./kawasan.json";
import { skemaBarang, skemaKawasan } from "./skema";
import { z } from "zod";

// Konten divalidasi sekali saat dimuat: JSON yang salah gagal di sini (dan di test), bukan di tengah permainan.
const barang: Barang[] = z.array(skemaBarang).parse(barangMentah);
const idBarang = new Set(barang.map((b) => b.id));

const kawasan: Kawasan[] = z
  .array(skemaKawasan)
  .parse(kawasanMentah)
  .map((k) => ({
    ...k,
    level: k.level.map((l): Level => {
      const takDikenal = l.barang.filter((id) => !idBarang.has(id));
      if (takDikenal.length > 0) throw new Error(`Level ${l.id} memakai barang tak dikenal: ${takDikenal.join(", ")}`);
      return { ...l, kawasanId: k.id, angkaMin: k.angkaMin, angkaMaks: k.angkaMaks };
    }),
  }))
  .sort((a, b) => a.nomor - b.nomor);

export function daftarKawasan(): Kawasan[] {
  return kawasan;
}

export function ambilKawasan(id: string | undefined): Kawasan | undefined {
  return kawasan.find((k) => k.id === id);
}

export function ambilLevel(id: string | undefined): Level | undefined {
  for (const k of kawasan) {
    const level = k.level.find((l) => l.id === id);
    if (level) return level;
  }
  return undefined;
}

export function ambilBarang(id: string): Barang {
  const b = barang.find((x) => x.id === id);
  if (!b) throw new Error(`Barang tak dikenal: ${id}`);
  return b;
}
