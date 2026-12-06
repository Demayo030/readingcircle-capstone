import { Pressable, StyleSheet, View } from 'react-native';

import { useFrame } from './Frame';

import { colors, fonts } from '@/theme/tokens';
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
 * 신규 가입자가 놓치지 않도록 말풍선을 크게, 닫기는 다른 팝업처럼 아래 '닫기' 버튼으로.
 */
export function Tutorial({ target, s, onClose }: { target: Rect | null; s: number; onClose: () => void }) {
  const { width } = useFrame();
  if (!target) return null;
  const d = 60 * s;
  const cx = target.x + target.w / 2;
  const cy = target.y + target.h / 2;
  const bubbleW = 250 * s;
  return (
    <View style={[StyleSheet.absoluteFill, styles.layer]}>
      <View style={[StyleSheet.absoluteFill, styles.dim]} />
      <View style={[styles.spot, { width: d, height: d, borderRadius: d / 2, left: cx - d / 2, top: cy - d / 2 }]}>
        <Icon name="plus" size={38 * s} color={colors.black} strokeWidth={2.2} />
      </View>
      <View style={[styles.tail, { left: cx - 8, top: cy + d / 2 + 10 }]} />
      <View
        style={[
          styles.bubble,
          { width: bubbleW, left: Math.max(16, Math.min(cx - 26 * s, width - 16 - bubbleW)), top: cy + d / 2 + 18 },
        ]}
      >
        <Txt style={{ fontFamily: fonts.bold, fontSize: 18, lineHeight: 26 }} color={colors.black}>
          <Txt style={{ fontFamily: fonts.bold, fontSize: 18 }} color={colors.main}>
            + 버튼
          </Txt>
          {'을 눌러\n'}
          <Txt style={{ fontFamily: fonts.bold, fontSize: 18 }} color={colors.main}>
            새로운 서클
          </Txt>
          {'을 시작해보세요!'}
        </Txt>
        <Txt style={{ fontFamily: fonts.medium, fontSize: 13, lineHeight: 19, marginTop: 8 }} color={colors.gray}>
          {'서클을 만들고 친구를 초대하면\n교환독서가 시작돼요.'}
        </Txt>
      </View>
      <Pressable
        onPress={onClose}
        style={({ pressed }) => [styles.close, pressed && { opacity: 0.7 }]}
        accessibilityRole="button"
        accessibilityLabel="안내 닫기"
      >
        <Txt style={{ fontFamily: fonts.bold, fontSize: 16 }} color={colors.black}>
          닫기
        </Txt>
      </Pressable>
    </View>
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
  bubble: { position: 'absolute', backgroundColor: colors.white2, borderRadius: 10, paddingHorizontal: 20, paddingVertical: 18 },
  close: {
    position: 'absolute',
    bottom: 48,
    left: 24,
    right: 24,
    height: 50,
    borderRadius: 10,
    backgroundColor: colors.white2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  layer: { zIndex: 100, elevation: 100 },
});
