import { impact, success, tick } from "@/lib/haptics";

/** Getaran lembut. Di balik interface agar bisa di-mock. */
export interface Haptik {
  ketuk(): void;
  letakkan(): void;
  berhasil(): void;
}

export const haptik: Haptik = {
  ketuk: tick,
  letakkan: impact,
  berhasil: success,
};
