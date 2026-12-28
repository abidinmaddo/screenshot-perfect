import { describe, expect, test } from "bun:test";

import { buatPermintaan } from "../domain/permintaan";
import { ambilBarang, ambilKawasan, ambilLevel, daftarKawasan } from "./repositori";
import { skemaKawasan } from "./skema";

describe("konten JSON", () => {
  test("lima kawasan, berurutan", () => {
    expect(daftarKawasan().map((k) => k.nama)).toEqual([
      "Pasar Pagi",
      "Toko Roti",
      "Kedai Mainan",
      "Warung Susu",
      "Pusat Kota",
    ]);
  });
  test("Pasar Pagi punya 12 level dengan rentang angka 1–5", () => {
    const pasar = ambilKawasan("pasar-pagi");
    expect(pasar?.level).toHaveLength(12);
    for (const level of pasar?.level ?? []) {
      expect(level.angkaMin).toBe(1);
      expect(level.angkaMaks).toBe(5);
    }
  });
  test("level pertama berjenis ambil dan permintaannya memakai barang yang ada", () => {
    const level = ambilLevel("1-1");
    expect(level?.jenis).toBe("ambil");
    for (const p of buatPermintaan(level!)) expect(ambilBarang(p.barangId).nama.length).toBeGreaterThan(0);
  });
  test("skema menolak rentang angka yang terbalik", () => {
    const hasil = skemaKawasan.safeParse({ id: "x", nomor: 1, nama: "X", angkaMin: 5, angkaMaks: 1, level: [] });
    expect(hasil.success).toBe(false);
  });
});
