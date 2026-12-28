import { describe, expect, test } from "bun:test";

import { buatSoalGerbang, periksaGerbang, tambahDigit } from "./gerbang";
import { karakterTerbuka, paketLebihMurah, PRODUK_SEMUA, produkKarakter, selaraskanHak, tafsirGalat } from "./hak";
import { kawasanTerbuka } from "./progres";
import { buatAcak } from "./prng";
import { bintangSesiSoal, jawab, mulaiSesiSoal, pilihanBenar, soalBerikutnya } from "./soal";
import type { JenisLevel, Level } from "./tipe";
import { bagianHari } from "./waktu";

const level = (jenis: JenisLevel, benih: number): Level => ({
  id: "x", kawasanId: "k", nomor: 2, jenis, benih, angkaMin: 1, angkaMaks: 10, jumlahTransaksi: 4, barang: ["apel"],
});

describe("soal pilihan", () => {
  test("menjawab benar semua memberi 3 bintang, untuk tiap jenis dan banyak benih", () => {
    for (const jenis of ["cocokkan", "bandingkan", "urutkan"] as const) {
      for (let benih = 1; benih <= 100; benih++) {
        let s = mulaiSesiSoal(level(jenis, benih));
        while (!s.selesai) {
          const soal = s.daftar[s.indeks];
          const i = soal.pilihan.findIndex((_, k) => pilihanBenar(soal, s.terpilih, k));
          expect(i).toBeGreaterThanOrEqual(0);
          s = jawab(s, i).sesi;
          if (s.terjawab) s = soalBerikutnya(s);
        }
        expect(bintangSesiSoal(s)).toBe(3);
      }
    }
  });
  test("jawaban salah hanya dicatat, tidak ada hukuman, minimal 1 bintang", () => {
    let s = mulaiSesiSoal(level("bandingkan", 7));
    const soal = s.daftar[0];
    const salah = soal.pilihan.findIndex((_, k) => !pilihanBenar(soal, [], k));
    for (let i = 0; i < 5; i++) s = jawab(s, salah).sesi;
    expect(s.indeks).toBe(0);
    expect(bintangSesiSoal(s)).toBe(1);
  });
});

describe("hak pembelian", () => {
  test("bawaan selalu terbuka; lainnya lewat produk sendiri atau paket", () => {
    expect(karakterTerbuka({ id: "kiko", bawaan: true }, [])).toBe(true);
    expect(karakterTerbuka({ id: "rubi", bawaan: false }, [])).toBe(false);
    expect(karakterTerbuka({ id: "rubi", bawaan: false }, [produkKarakter("rubi")])).toBe(true);
    expect(karakterTerbuka({ id: "rubi", bawaan: false }, [PRODUK_SEMUA])).toBe(true);
  });
  test("offline: yang sudah dibeli tetap terbuka; toko menjawab: refund ikut tertutup", () => {
    const dikenal = [produkKarakter("rubi"), PRODUK_SEMUA];
    expect(selaraskanHak([produkKarakter("rubi")], null, dikenal)).toEqual([produkKarakter("rubi")]);
    expect(selaraskanHak([produkKarakter("rubi")], [], dikenal)).toEqual([]);
  });
  test("galat toko dan harga paket", () => {
    expect(tafsirGalat("user-cancelled")).toBe("dibatalkan");
    expect(tafsirGalat("deferred-payment")).toBe("tertunda");
    expect(tafsirGalat("apa-saja")).toBe("gagal");
    expect(paketLebihMurah([10, 10], 15)).toBe(true);
    expect(paketLebihMurah([10, 10], 20)).toBe(false);
  });
});

describe("gerbang orang tua", () => {
  test("soal ditulis dengan kata dan jawaban salah ditolak", () => {
    const soal = buatSoalGerbang(buatAcak(1));
    expect(soal.teks).toMatch(/^Berapa \w+ kali \w+\?$/);
    expect(periksaGerbang(soal, String(soal.jawaban))).toBe(true);
    expect(periksaGerbang(soal, String(soal.jawaban + 1))).toBe(false);
    expect(periksaGerbang(soal, "")).toBe(false);
  });
  test("soal baru berbeda dari soal sebelumnya", () => {
    const a = buatSoalGerbang(buatAcak(5));
    const b = buatSoalGerbang(buatAcak(5), a);
    expect(a.a === b.a && a.b === b.b).toBe(false);
  });
  test("keypad paling banyak 3 digit", () => {
    expect(tambahDigit("12", "3")).toBe("123");
    expect(tambahDigit("123", "4")).toBe("123");
    expect(tambahDigit("", "0")).toBe("");
  });
});

test("kawasan terbuka lewat progres; latar mengikuti jam", () => {
  expect(kawasanTerbuka(1, 0)).toBe(true);
  expect(kawasanTerbuka(2, 5)).toBe(false);
  expect(kawasanTerbuka(2, 6)).toBe(true);
  expect(bagianHari(7)).toBe("pagi");
  expect(bagianHari(12)).toBe("siang");
  expect(bagianHari(16)).toBe("sore");
  expect(bagianHari(22)).toBe("malam");
});
