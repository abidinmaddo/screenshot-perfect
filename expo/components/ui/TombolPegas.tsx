import type { ReactNode } from "react";
import { Pressable, type PressableProps, type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { useGerakTenang } from "@/lib/gerak";
import { tempo } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface TombolPegasProps extends Omit<PressableProps, "style" | "children"> {
  /** Wajib: anak belum membaca, pembaca layar harus bisa menyebut tombolnya. */
  accessibilityLabel: string;
  children: ReactNode;
  /** Kelas area sentuh (minimal 96×96). */
  className?: string;
  /** Kelas permukaan yang terlihat dan ikut memantul. */
  kelasIsi?: string;
  gayaIsi?: StyleProp<ViewStyle>;
  /** Permukaan mengisi lebar area sentuh. */
  penuh?: boolean;
}

/** Tombol besar untuk anak: area sentuh minimal 96, memantul saat ditekan. */
export function TombolPegas({
  children,
  className,
  kelasIsi,
  gayaIsi,
  penuh,
  disabled,
  onPressIn,
  onPressOut,
  ...lain
}: TombolPegasProps) {
  const tenang = useGerakTenang();
  const skala = useSharedValue(1);
  const gaya = useAnimatedStyle(() => ({ transform: [{ scale: skala.value }] }));
  const tekan = (ke: number) => {
    if (!tenang) skala.value = withSpring(ke, { dampingRatio: 1, duration: tempo.press });
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      className={cn("min-h-[96px] min-w-[96px] items-center justify-center active:opacity-90", className)}
      onPressIn={(e) => {
        tekan(0.93);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        tekan(1);
        onPressOut?.(e);
      }}
      {...lain}
    >
      <Animated.View style={[penuh ? styles.penuh : undefined, gaya]}>
        <View className={kelasIsi} style={gayaIsi}>
          {children}
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({ penuh: { alignSelf: "stretch" } });
