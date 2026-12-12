import { Pressable, StyleSheet, View } from 'react-native';

import { useFrame } from './Frame';

import { colors, fonts } from '@/theme/tokens';
import { Txt } from './Txt';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * 첫접속 안내: 화면을 덮지 않고 + 버튼 바로 아래에 말풍선만 띄운다.
 * 말풍선을 누르면 닫히고, + 버튼은 그대로 눌러 새 서클 만들기로 갈 수 있다.
 */
export function Tutorial({
  target,
  s,
  onClose,
}: {
  target: Rect | null;
  s: number;
  onClose: () => void;
  /** (예전 강조형 안내용, 지금은 쓰지 않음) */
  onPlus?: () => void;
}) {
  const { width } = useFrame();
  if (!target) return null;
  const cx = target.x + target.w / 2;
  const top = target.y + target.h + 6;
  const bubbleW = 236 * s;
  const left = Math.max(16, Math.min(cx - bubbleW + 34 * s, width - 16 - bubbleW));
  return (
    <View style={[StyleSheet.absoluteFill, styles.layer]} pointerEvents="box-none">
      <View style={[styles.tail, { left: cx - 8, top }]} pointerEvents="none" />
      <Pressable
        onPress={onClose}
        style={[styles.bubble, { width: bubbleW, left, top: top + 8 }]}
        accessibilityRole="button"
        accessibilityLabel="안내 닫기"
      >
        <Txt style={{ fontFamily: fonts.bold, fontSize: 15, lineHeight: 22 }} color={colors.white2}>
          {'+ 버튼을 눌러\n새로운 서클을 시작해보세요!'}
        </Txt>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  tail: {
    position: 'absolute',
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 9,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.main,
  },
  bubble: {
    position: 'absolute',
    backgroundColor: colors.main,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  layer: { zIndex: 100, elevation: 100 },
});
