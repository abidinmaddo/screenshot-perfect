import type { Barang, Karakter, Kawasan, Level } from "../domain/tipe";
import barangMentah from "./barang.json";
import karakterMentah from "./karakter.json";
import kawasanMentah from "./kawasan.json";
import { skemaBarang, skemaKarakter, skemaKawasan } from "./skema";
import { z } from "zod";

// Konten divalidasi sekali saat dimuat: JSON yang salah gagal di sini (dan di test), bukan di tengah permainan.
const barang: Barang[] = z.array(skemaBarang).parse(barangMentah);
const idBarang = new Set(barang.map((b) => b.id));

const karakter: Karakter[] = z.array(skemaKarakter).parse(karakterMentah);
const idKarakter = new Set(karakter.map((k) => k.id));

const kawasan: Kawasan[] = z
  .array(skemaKawasan)
  .parse(kawasanMentah)
  .map((k) => {
    if (!idKarakter.has(k.tuanRumah)) throw new Error(`Kawasan ${k.id} memakai karakter tak dikenal: ${k.tuanRumah}`);
    return k;
  })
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

export function daftarBarang(): Barang[] {
  return barang;
}

export function daftarKarakter(): Karakter[] {
  return karakter;
}

export function ambilKarakter(id: string | null | undefined): Karakter | undefined {
  return karakter.find((k) => k.id === id);
}

/** Level sesudah `id` di kawasan yang sama, bila ada. */
export function levelSesudah(id: string): Level | undefined {
  for (const k of kawasan) {
    const i = k.level.findIndex((l) => l.id === id);
    if (i >= 0) return k.level[i + 1];
  }
  return undefined;
}
