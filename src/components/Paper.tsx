import type { ReactNode } from 'react';
import { ImageBackground, StyleSheet, type ViewStyle } from 'react-native';

import { images } from '@/data/assets';
import { colors } from '@/theme/tokens';

/** 화면 공통 배경: 종이 질감 + 흰색 70% (Figma 배경 이미지 + 흰 사각형 opacity .7) */
export function Paper({ children, style }: { children?: ReactNode; style?: ViewStyle }) {
  return (
    <ImageBackground source={images.paper} resizeMode="cover" style={[styles.fill, style]} imageStyle={styles.texture}>
      {children}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.paper },
  texture: { opacity: 0.9 },
});

/**
 * 부모를 꽉 채우는 이미지 스타일.
 * 웹에서는 StyleSheet.absoluteFill만 주면 로컬 이미지의 원본 크기(가로·세로)가 그대로 적용돼
 * 표지가 확대된 것처럼 일부만 보이는 문제가 있어, 100% 크기를 함께 지정한다.
 */
export const fillImage = { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' } as const;
