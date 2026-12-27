export type BagianHari = "pagi" | "siang" | "sore" | "malam";

/** Bagian hari dari jam perangkat (0–23); latar toko dan peta mengikutinya. */
export function bagianHari(jam: number): BagianHari {
  if (jam >= 5 && jam < 10) return "pagi";
  if (jam >= 10 && jam < 15) return "siang";
  if (jam >= 15 && jam < 18) return "sore";
  return "malam";
}
