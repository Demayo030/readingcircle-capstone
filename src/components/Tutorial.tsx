import { Pressable, StyleSheet, View } from 'react-native';

import { useFrame } from './Frame';

import { colors } from '@/theme/tokens';
import { Icon } from './Icon';
import { Txt } from './Txt';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * 첫접속 튜토리얼 (104:9925): 화면을 어둡게 덮고 + 버튼만 흰 원으로 강조, 말풍선으로 안내.
 * 아무 곳이나 누르면 닫힌다.
 */
export function Tutorial({ target, s, onClose }: { target: Rect | null; s: number; onClose: () => void }) {
  const { width } = useFrame();
  if (!target) return null;
  const d = 60 * s;
  const cx = target.x + target.w / 2;
  const cy = target.y + target.h / 2;
  const bubbleW = 171 * s;
  return (
    <Pressable style={[StyleSheet.absoluteFill, styles.layer]} onPress={onClose} accessibilityRole="button" accessibilityLabel="안내 닫기">
      <View style={[StyleSheet.absoluteFill, styles.dim]} />
      <View style={[styles.spot, { width: d, height: d, borderRadius: d / 2, left: cx - d / 2, top: cy - d / 2 }]}>
        <Icon name="plus" size={38 * s} color={colors.black} strokeWidth={2.2} />
      </View>
      <View style={[styles.tail, { left: cx - 8, top: cy + d / 2 + 10 }]} />
      <View style={[styles.bubble, { width: bubbleW, left: Math.max(16, Math.min(cx - 26 * s, width - 16 - bubbleW)), top: cy + d / 2 + 18 }]}>
        <Txt variant="caption" color={colors.black} style={{ lineHeight: 18 }}>
          <Txt variant="captionBold" color={colors.main}>
            + 버튼
          </Txt>
          {'을 눌러 '}
          <Txt variant="caption" color={colors.main}>
            새로운 서클
          </Txt>
          {'을\n생성할 수 있어요!'}
        </Txt>
      </View>
      <Txt variant="caption" color={colors.white} style={[styles.hint, { top: cy + d / 2 + 96 * s, right: 16 }]}>
        화면을 누르면 닫혀요
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  dim: { backgroundColor: 'rgba(0, 0, 0, 0.62)' },
  spot: { position: 'absolute', backgroundColor: colors.white2, alignItems: 'center', justifyContent: 'center' },
  tail: {
    position: 'absolute',
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 9,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.white2,
  },
  bubble: { position: 'absolute', backgroundColor: colors.white2, borderRadius: 4, paddingHorizontal: 16, paddingVertical: 14 },
  hint: { position: 'absolute', opacity: 0.8 },
  layer: { zIndex: 100, elevation: 100 },
});
