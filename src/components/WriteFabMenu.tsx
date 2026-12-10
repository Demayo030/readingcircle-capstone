import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { PostType } from '@/data/types';
import { colors, fonts, shadow } from '@/theme/tokens';
import { Icon, type IconName } from './Icon';
import { Txt } from './Txt';

export const WRITE_MENU: { type: PostType; label: string; icon: IconName }[] = [
  { type: 'comment', label: '댓글', icon: 'mood' },
  { type: 'question', label: '질문', icon: 'chat' },
  { type: 'vote', label: '투표', icon: 'archive' },
  { type: 'link', label: '링크', icon: 'attachment' },
];

const native = Platform.OS !== 'web';

/**
 * 도서별 게시판 + 버튼과 작성 메뉴(댓글·질문·투표·링크).
 * 열면 뒤가 살짝 어두워지고, + 버튼에 가까운 항목부터 차례로 떠오른다. + 는 × 로 돌아간다.
 */
export function WriteFabMenu({
  open,
  onToggle,
  onPick,
  s,
  style,
}: {
  open: boolean;
  onToggle: () => void;
  onPick: (type: PostType) => void;
  s: number;
  /** + 버튼 묶음의 위치 (absolute right/bottom) */
  style: StyleProp<ViewStyle>;
}) {
  const [progress] = useState(() => new Animated.Value(0));
  const [items] = useState(() => WRITE_MENU.map(() => new Animated.Value(0)));

  // 메뉴는 늘 그려 두고, 닫혀 있을 때는 투명 + 터치 안 됨 (닫히는 애니메이션도 보이게)
  useEffect(() => {
    Animated.timing(progress, {
      toValue: open ? 1 : 0,
      duration: open ? 220 : 160,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: native,
    }).start();
    // 아래(+ 버튼 쪽) 항목부터 위로 차례로
    const order = [...items].reverse();
    Animated.stagger(
      open ? 45 : 25,
      (open ? order : items).map((v) =>
        Animated.spring(v, { toValue: open ? 1 : 0, useNativeDriver: native, speed: 18, bounciness: open ? 7 : 0 }),
      ),
    ).start();
  }, [open, progress, items]);

  const fab = 64 * s;
  return (
    <>
      <Animated.View
        style={[StyleSheet.absoluteFill, styles.dim, { opacity: progress }]}
        pointerEvents={open ? 'auto' : 'none'}
        aria-hidden={!open}
      >
        {open && <Pressable style={StyleSheet.absoluteFill} onPress={onToggle} accessibilityLabel="메뉴 닫기" />}
      </Animated.View>
      <View style={[styles.area, style]} pointerEvents="box-none">
        <View
          style={{ alignItems: 'flex-end', gap: 10 }}
          pointerEvents={open ? 'box-none' : 'none'}
          // 닫혀 있을 때는 화면 낭독기에도 숨긴다
          aria-hidden={!open}
          importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
          accessibilityElementsHidden={!open}
        >
          {WRITE_MENU.map((m, i) => {
            const v = items[i];
            return (
              <Animated.View
                key={m.type}
                style={{
                  opacity: v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1], extrapolate: 'clamp' }),
                  transform: [
                    { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [18 * s, 0] }) },
                    { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) },
                  ],
                }}
              >
                <Pressable
                  onPress={() => onPick(m.type)}
                  style={({ pressed }) => [
                    styles.pill,
                    { height: 46 * s, paddingLeft: 7 * s, paddingRight: 18 * s, gap: 10 * s },
                    pressed && { backgroundColor: colors.grayLight },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`${m.label} 작성`}
                >
                  <View style={[styles.iconDot, { width: 32 * s, height: 32 * s, borderRadius: 16 * s }]}>
                    <Icon name={m.icon} size={17 * s} color={colors.white2} />
                  </View>
                  <Txt style={[styles.label, { fontSize: 15 * s }]} color={colors.ink}>
                    {m.label}
                  </Txt>
                </Pressable>
              </Animated.View>
            );
          })}
        </View>
        <Pressable
          onPress={onToggle}
          style={[styles.fab, { width: fab, height: fab, borderRadius: fab / 2, marginTop: 4 * s }]}
          accessibilityRole="button"
          accessibilityLabel={open ? '작성 메뉴 닫기' : '게시물 작성'}
        >
          <Animated.View
            style={{ transform: [{ rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] }) }] }}
          >
            <Icon name="plus" size={38 * s} color={colors.ink} strokeWidth={1.6} />
          </Animated.View>
        </Pressable>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  dim: { backgroundColor: 'rgba(0,0,0,0.28)' },
  area: { position: 'absolute', alignItems: 'flex-end', gap: 10 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    backgroundColor: colors.white2,
    ...shadow.fab,
  },
  iconDot: { backgroundColor: colors.main, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: fonts.bold },
  fab: { backgroundColor: colors.white2, alignItems: 'center', justifyContent: 'center', ...shadow.fab },
});
