// Hak pembelian: karakter mana yang terbuka. TypeScript murni agar bisa dites tanpa toko.

const AWALAN = "com.plasodig.toanke";

/** Paket "Buka Semua Karakter". */
export const PRODUK_SEMUA = `${AWALAN}.semua_karakter`;

/** ID produk sekali beli (non-consumable) untuk satu karakter. */
export function produkKarakter(karakterId: string): string {
  return `${AWALAN}.karakter.${karakterId}`;
}

export function karakterTerbuka(karakter: { id: string; bawaan: boolean }, hak: readonly string[]): boolean {
  return karakter.bawaan || hak.includes(PRODUK_SEMUA) || hak.includes(produkKarakter(karakter.id));
}

/**
 * Menyelaraskan hak tersimpan dengan jawaban toko saat aplikasi dibuka.
 * `dariToko` null berarti toko tidak terjangkau (offline): yang sudah dibeli tetap terbuka.
 * Bila toko menjawab, jawabannya yang dipakai, sehingga pembelian yang dikembalikan (refund) ikut tertutup.
 */
export function selaraskanHak(lokal: readonly string[], dariToko: readonly string[] | null, dikenal: readonly string[]): string[] {
  const sumber = dariToko ?? lokal;
  return [...new Set(sumber.filter((id) => dikenal.includes(id)))].sort();
}

export type HasilBeli = "berhasil" | "tertunda" | "dibatalkan" | "gagal" | "tidak-tersedia";

/** Status pembelian dari toko. "pending" mencakup pembayaran tertunda dan persetujuan orang tua (Ask to Buy). */
export function tafsirStatus(status: "purchased" | "pending" | "unknown"): HasilBeli {
  if (status === "purchased") return "berhasil";
  if (status === "pending") return "tertunda";
  return "gagal";
}

/** Kode galat toko (ejaan OpenIAP) menjadi hasil yang bisa ditampilkan dengan pesan netral. */
export function tafsirGalat(kode: string | undefined): HasilBeli {
  switch (kode) {
    case "user-cancelled":
      return "dibatalkan";
    case "deferred-payment":
    case "pending":
      return "tertunda";
    case "already-owned":
      return "berhasil";
    case "iap-not-available":
    case "billing-unavailable":
    case "item-unavailable":
      return "tidak-tersedia";
    default:
      return "gagal";
  }
}

/** Pesan netral untuk orang tua. Tidak pernah ditampilkan kepada anak. */
export function pesanHasil(hasil: HasilBeli): string {
  switch (hasil) {
    case "berhasil":
      return "Pembelian berhasil. Karakter sudah terbuka.";
    case "tertunda":
      return "Pembelian menunggu persetujuan atau pembayaran. Karakter terbuka setelah selesai.";
    case "dibatalkan":
      return "Pembelian dibatalkan.";
    case "tidak-tersedia":
      return "Toko belum bisa dihubungi. Coba lagi nanti.";
    case "gagal":
      return "Pembelian belum berhasil. Tidak ada biaya yang ditagihkan.";
  }
}

/** Paket hanya ditawarkan sebagai "lebih hemat" bila memang lebih murah dari jumlah harga satuan. */
export function paketLebihMurah(hargaSatuan: readonly number[], hargaPaket: number): boolean {
  return hargaSatuan.length > 0 && hargaPaket < hargaSatuan.reduce((a, b) => a + b, 0);
}
