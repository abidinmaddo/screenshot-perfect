import { describe, expect, test } from "bun:test";

import { terbilang, ucapanTransaksi } from "./angka";
import { hitungBintang } from "./bintang";
import { buatPermintaan } from "./permintaan";
import { gabungBintang, levelTerbuka, totalBintang } from "./progres";
import { buatAcak } from "./prng";
import { ambilBarang, bintangSesi, kembalikanBarang, mulaiSesi, serahkanKeranjang, transaksiBerikutnya } from "./sesi";
import type { Level } from "./tipe";
import { ambil, kembalikan, mulaiTransaksi, serahkan } from "./transaksi";

const level: Level = {
  id: "1-1",
  kawasanId: "pasar-pagi",
  nomor: 1,
  jenis: "ambil",
  benih: 101,
  angkaMin: 1,
  angkaMaks: 5,
  jumlahTransaksi: 3,
  barang: ["apel", "wortel", "pisang"],
};

describe("PRNG", () => {
  test("benih yang sama menghasilkan urutan yang sama", () => {
    const a = buatAcak(42);
    const b = buatAcak(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
  test("benih berbeda menghasilkan urutan berbeda", () => {
    expect(buatAcak(1)()).not.toBe(buatAcak(2)());
  });
});

describe("generator permintaan", () => {
  test("deterministik per level", () => {
    expect(buatPermintaan(level)).toEqual(buatPermintaan(level));
  });
  test("kawasan 1 hanya meminta angka 1–5 dan rak selalu punya lebih", () => {
    for (let benih = 1; benih <= 200; benih++) {
      const daftar = buatPermintaan({ ...level, benih });
      expect(daftar).toHaveLength(3);
      for (const p of daftar) {
        expect(p.jumlah).toBeGreaterThanOrEqual(1);
        expect(p.jumlah).toBeLessThanOrEqual(5);
        expect(p.tersedia).toBeGreaterThan(p.jumlah);
        expect(p.tersedia).toBeLessThanOrEqual(6);
        expect(level.barang).toContain(p.barangId);
      }
    }
  });
  test("dua permintaan berurutan tidak meminta jumlah yang sama", () => {
    for (let benih = 1; benih <= 200; benih++) {
      const daftar = buatPermintaan({ ...level, benih });
      for (let i = 1; i < daftar.length; i++) expect(daftar[i].jumlah).not.toBe(daftar[i - 1].jumlah);
    }
  });
});

describe("transaksi", () => {
  const p = { barangId: "apel", jumlah: 3, tersedia: 5 };
  test("jumlah pas menyelesaikan transaksi", () => {
    const t = ambil(ambil(ambil(mulaiTransaksi(p))));
    const { transaksi, hasil } = serahkan(t);
    expect(hasil).toBe("pas");
    expect(transaksi.terpenuhi).toBe(true);
    expect(transaksi.salah).toBe(0);
  });
  test("kurang dan lebih dihitung sebagai percobaan, tanpa mengosongkan keranjang", () => {
    const kurang = serahkan(ambil(mulaiTransaksi(p)));
    expect(kurang.hasil).toBe("kurang");
    expect(kurang.transaksi.salah).toBe(1);
    expect(kurang.transaksi.diKeranjang).toBe(1);
    const lebih = serahkan(ambil(ambil(ambil(ambil(mulaiTransaksi(p))))));
    expect(lebih.hasil).toBe("lebih");
  });
  test("keranjang kosong tidak dihitung sebagai percobaan", () => {
    const { transaksi, hasil } = serahkan(mulaiTransaksi(p));
    expect(hasil).toBe("kosong");
    expect(transaksi.salah).toBe(0);
  });
  test("tidak bisa mengambil melebihi isi rak atau mengembalikan dari keranjang kosong", () => {
    let t = mulaiTransaksi(p);
    for (let i = 0; i < 9; i++) t = ambil(t);
    expect(t.diKeranjang).toBe(5);
    expect(kembalikan(mulaiTransaksi(p)).diKeranjang).toBe(0);
  });
});

describe("bintang", () => {
  test("1–3 bintang dari jumlah percobaan, minimal 1", () => {
    expect(hitungBintang(0)).toBe(3);
    expect(hitungBintang(1)).toBe(2);
    expect(hitungBintang(2)).toBe(2);
    expect(hitungBintang(3)).toBe(1);
    expect(hitungBintang(99)).toBe(1);
  });
});

describe("level pertama (sesi)", () => {
  function isiPas(s: ReturnType<typeof mulaiSesi>) {
    for (let i = 0; i < s.transaksi.permintaan.jumlah; i++) s = ambilBarang(s);
    return s;
  }
  test("main tanpa salah selesai dengan 3 bintang", () => {
    let s = mulaiSesi(level);
    while (!s.selesai) {
      const r = serahkanKeranjang(isiPas(s));
      expect(r.hasil).toBe("pas");
      s = transaksiBerikutnya(r.sesi);
    }
    expect(s.indeks).toBe(2);
    expect(bintangSesi(s)).toBe(3);
  });
  test("salah berkali-kali tetap selesai dengan 1 bintang", () => {
    let s = mulaiSesi(level);
    for (let i = 0; i < 4; i++) {
      // Isi rak penuh selalu lebih banyak dari yang diminta.
      let penuh = s;
      for (let j = 0; j < s.transaksi.permintaan.tersedia; j++) penuh = ambilBarang(penuh);
      const r = serahkanKeranjang(penuh);
      expect(r.hasil).toBe("lebih");
      s = { ...r.sesi, transaksi: { ...r.sesi.transaksi, diKeranjang: 0 } };
    }
    while (!s.selesai) s = transaksiBerikutnya(serahkanKeranjang(isiPas(s)).sesi);
    expect(bintangSesi(s)).toBe(1);
  });
  test("tidak lanjut ke pembeli berikutnya sebelum transaksi terpenuhi", () => {
    const s = ambilBarang(mulaiSesi(level));
    expect(transaksiBerikutnya(s)).toBe(s);
    expect(kembalikanBarang(s).transaksi.diKeranjang).toBe(0);
  });
});

describe("progres", () => {
  test("bintang terbaik disimpan, main ulang tidak menguranginya", () => {
    const a = gabungBintang({}, "1-1", 3);
    expect(gabungBintang(a, "1-1", 1)).toEqual({ "1-1": 3 });
    expect(totalBintang(gabungBintang(a, "1-2", 2))).toBe(5);
  });
  test("level terbuka lewat progres bermain", () => {
    expect(levelTerbuka(1, undefined)).toBe(true);
    expect(levelTerbuka(2, undefined)).toBe(false);
    expect(levelTerbuka(2, 1)).toBe(true);
  });
});

describe("angka dibacakan", () => {
  test("1–20 dalam Bahasa Indonesia", () => {
    expect(terbilang(1)).toBe("satu");
    expect(terbilang(10)).toBe("sepuluh");
    expect(terbilang(11)).toBe("sebelas");
    expect(terbilang(15)).toBe("lima belas");
    expect(terbilang(20)).toBe("dua puluh");
    expect(() => terbilang(21)).toThrow();
  });
  test("ucapan transaksi", () => {
    expect(ucapanTransaksi(3, "apel")).toBe("tiga apel");
  });
});
