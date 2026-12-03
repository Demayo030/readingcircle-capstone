import { createContext, useContext, type ReactNode } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { colors, DESIGN_WIDTH } from '@/theme/tokens';

/**
 * 앱이 그려지는 영역의 크기.
 * - 휴대폰(앱/모바일 웹): 화면 전체
 * - PC 웹: 가운데에 폰 크기(430×932) 프레임
 */
const FrameContext = createContext({ width: DESIGN_WIDTH, height: 932 });

const PHONE = { width: 430, height: 932 };
const DESKTOP_BREAKPOINT = 600;

export function AppFrame({ children }: { children: ReactNode }) {
  const win = useWindowDimensions();
  const desktop = Platform.OS === 'web' && win.width >= DESKTOP_BREAKPOINT;

  if (!desktop) {
    return (
      <FrameContext.Provider value={{ width: win.width, height: win.height }}>
        <View style={styles.full}>{children}</View>
      </FrameContext.Provider>
    );
  }

  const height = Math.min(PHONE.height, win.height - 32);
  return (
    <FrameContext.Provider value={{ width: PHONE.width, height }}>
      <View style={styles.desktop}>
        <View style={[styles.phone, { width: PHONE.width, height }]}>{children}</View>
      </View>
    </FrameContext.Provider>
  );
}

export function useFrame() {
  return useContext(FrameContext);
}

/** Figma(430 폭) 수치를 현재 화면 폭에 맞게 바꾸는 배율 */
export function useScale() {
  const { width } = useFrame();
  return Math.min(width / DESIGN_WIDTH, 1.15);
}

const styles = StyleSheet.create({
  full: { flex: 1, backgroundColor: colors.paper },
  desktop: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.desktopBg },
  phone: {
    overflow: 'hidden',
    borderRadius: 28,
    backgroundColor: colors.paper,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
  },
});
