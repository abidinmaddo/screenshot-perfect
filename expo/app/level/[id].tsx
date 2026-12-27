import { Redirect, useLocalSearchParams } from "expo-router";

import { ambilLevel } from "@/data/repositori";
import { jenisBisaDimainkan } from "@/features/level/jenis";
import { LayarAmbil } from "@/features/level/LayarAmbil";

export default function RuteLevel() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const level = ambilLevel(id);
  if (!level || !jenisBisaDimainkan(level.jenis)) return <Redirect href="/" />;
  return <LayarAmbil level={level} />;
}
