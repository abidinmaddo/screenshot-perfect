import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export interface TabAplikasi {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: AndroidSymbol;
}

// Satu daftar untuk bilah tab di iPhone, Android, dan Quick view.
export const tabs: TabAplikasi[] = [
  { name: "index", title: "Toko", sf: { default: "storefront", selected: "storefront.fill" }, md: "storefront", web: "storefront" },
  { name: "pembeli", title: "Pembeli", sf: { default: "pawprint", selected: "pawprint.fill" }, md: "pets", web: "pets" },
  { name: "hadiah", title: "Hadiah", sf: { default: "gift", selected: "gift.fill" }, md: "redeem", web: "redeem" },
  { name: "pengaturan", title: "Pengaturan", sf: { default: "gearshape", selected: "gearshape.fill" }, md: "settings", web: "settings" },
];
