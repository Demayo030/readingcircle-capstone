import type { ReactNode } from 'react';
import { ImageBackground, StyleSheet, type ViewStyle } from 'react-native';

import { images } from '@/data/assets';
import { colors } from '@/theme/tokens';

/** 화면 공통 배경: 종이 질감 + 흰색 70% (Figma 배경 이미지 + 흰 사각형 opacity .7) */
export function Paper({ children, style }: { children?: ReactNode; style?: ViewStyle }) {
  return (
    <ImageBackground
      source={images.paper}
      resizeMode="cover"
      style={[styles.fill, style]}
      imageStyle={styles.texture}
    >
      {children}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.paper },
  texture: { opacity: 0.9 },
});
