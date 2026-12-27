export type PetaBintang = Record<string, number>;

/** Menyimpan bintang terbaik: main ulang tidak pernah mengurangi bintang. */
export function gabungBintang(peta: PetaBintang, levelId: string, bintang: number): PetaBintang {
  if ((peta[levelId] ?? 0) >= bintang) return peta;
  return { ...peta, [levelId]: bintang };
}

export function totalBintang(peta: PetaBintang): number {
  return Object.values(peta).reduce((jumlah, b) => jumlah + b, 0);
}

/** Level pertama selalu terbuka; level lain terbuka setelah level sebelumnya selesai. */
export function levelTerbuka(nomor: number, bintangSebelumnya: number | undefined): boolean {
  return nomor <= 1 || (bintangSebelumnya ?? 0) >= 1;
}
