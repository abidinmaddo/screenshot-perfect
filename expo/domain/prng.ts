/** PRNG mulberry32: deterministik per benih, menghasilkan angka di [0, 1). */
export function buatAcak(benih: number): () => number {
  let a = benih >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Bilangan bulat acak di [min, maks], kedua ujung termasuk. */
export function bulatAcak(acak: () => number, min: number, maks: number): number {
  return min + Math.floor(acak() * (maks - min + 1));
}
