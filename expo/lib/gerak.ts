import { useProgres } from "@/features/progres/store";

import { useReduceMotion } from "./motion";

/** True bila "Kurangi Animasi" menyala di aplikasi atau di pengaturan sistem. */
export function useGerakTenang(): boolean {
  const pilihan = useProgres((s) => s.kurangiAnimasi);
  const sistem = useReduceMotion();
  return pilihan || sistem;
}
