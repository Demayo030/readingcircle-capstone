import { createContext, useContext, useEffect, type ReactNode } from 'react';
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

/**
 * 모바일 웹(특히 아이폰 사파리)은 입력창에 포커스가 가면 문서 전체를 위로 밀어 올리고,
 * 키보드를 내려도 되돌리지 않는 경우가 있다. 키보드가 닫히면 스크롤을 원위치로 돌린다.
 */
function useWebKeyboardReset() {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const reset = () => {
      const active = document.activeElement;
      const typing = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA');
      if (!typing) window.scrollTo(0, 0);
    };
    const onFocusOut = () => setTimeout(reset, 80);
    const vv = window.visualViewport;
    let lastHeight = vv?.height ?? window.innerHeight;
    const onViewport = () => {
      const h = vv?.height ?? window.innerHeight;
      if (h > lastHeight + 80) reset(); // 키보드가 내려감
      lastHeight = h;
    };
    document.addEventListener('focusout', onFocusOut);
    vv?.addEventListener('resize', onViewport);
    return () => {
      document.removeEventListener('focusout', onFocusOut);
      vv?.removeEventListener('resize', onViewport);
    };
  }, []);
}

export function AppFrame({ children }: { children: ReactNode }) {
  const win = useWindowDimensions();
  useWebKeyboardReset();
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
  const { width, height } = useFrame();
  // Figma(430×932)보다 작은 폰에서만 같은 비율로 줄이고, 넓어도 키우지 않는다.
  // 세로가 짧은 폰(안드로이드 하단 바, 16:9 등)에서 아래가 잘리지 않게 세로 비율도 보되,
  // 폭 기준보다 12% 넘게 줄이지는 않는다 (글씨가 너무 작아지지 않게).
  const byWidth = width / DESIGN_WIDTH;
  const byHeight = height / 932;
  return Math.min(byWidth, Math.max(byHeight, byWidth * 0.88), 1);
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
