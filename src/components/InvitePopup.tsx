import { router } from 'expo-router';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { circleArt } from '@/data/assets';
import { nameIn } from '@/data/clubStore';
import type { Circle } from '@/data/types';
import { colors, fonts } from '@/theme/tokens';
import { useScale } from './Frame';
import { Icon } from './Icon';
import { Txt } from './Txt';

/**
 * 서클 초대 팝업 (서클참여하기_팝업 15:12330): 봉투 속 서클 표지 + 문구 + '참여하기'.
 * 참여하기 → 펜 색 · 책 고르기 (/join/[circleId])
 */
export function InvitePopup({ circle, onClose }: { circle: Circle; onClose: () => void }) {
  const s = useScale();
  const host = circle.adminId ? nameIn(circle.adminId, circle.id) : '';
  return (
    <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="초대 팝업 닫기">
      <Pressable style={[styles.card, { width: 398 * s }]} onPress={() => {}}>
        <Pressable onPress={onClose} style={styles.x} hitSlop={12} accessibilityRole="button" accessibilityLabel="닫기">
          <Icon name="close" size={20} color={colors.black} />
        </Pressable>
        {/* 봉투 */}
        <View style={[styles.envelope, { width: 136 * s, height: 112 * s, marginTop: 22 * s }]}>
          <Image source={circleArt(circle)} style={[styles.letter, { width: 96 * s, height: 86 * s, left: 20 * s }]} />
          <View style={[styles.pocket, { height: 66 * s }]} />
          <View
            style={[
              styles.flap,
              { borderLeftWidth: 68 * s, borderRightWidth: 68 * s, borderTopWidth: 34 * s, bottom: 32 * s },
            ]}
          />
        </View>
        <Txt style={styles.text} color={colors.black}>
          {`${host}님으로부터 서클 초대장을 받았어요!\n‘${circle.name}' 서클 교환독서를 시작할까요?`}
        </Txt>
        <Pressable
          onPress={() => {
            onClose();
            router.push(`/join/${circle.id}`);
          }}
          style={({ pressed }) => [styles.button, pressed && { opacity: 0.8 }]}
          accessibilityRole="button"
        >
          <Txt style={{ fontFamily: fonts.bold, fontSize: 16 }} color={colors.black}>
            참여하기
          </Txt>
        </Pressable>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 900,
    backgroundColor: 'rgba(0,0,0,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderRadius: 9,
    backgroundColor: colors.white2,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  x: { position: 'absolute', top: 14, right: 14 },
  envelope: { alignItems: 'center', justifyContent: 'flex-end' },
  letter: { position: 'absolute', top: 0 },
  pocket: { width: '100%', backgroundColor: colors.main, borderRadius: 4 },
  flap: {
    position: 'absolute',
    width: 0,
    height: 0,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#2B3670',
  },
  text: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 24, textAlign: 'center', marginTop: 22 },
  button: {
    alignSelf: 'stretch',
    height: 51,
    marginTop: 18,
    borderRadius: 7,
    backgroundColor: colors.white2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 0 },
    elevation: 2,
  },
});
