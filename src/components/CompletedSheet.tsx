import { useEffect, useState } from 'react';
import { Animated, PanResponder, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useReports } from '@/data/reportStore';
import { useCircles, useMe } from '@/data/store';
import { useLatest } from '@/hooks/useLatest';
import { colors, radius } from '@/theme/tokens';
import { CompletedList } from './CompletedList';
import { useFrame } from './Frame';
import { Icon } from './Icon';
import { Txt } from './Txt';

/** 접혔을 때 보이는 높이. Figma 92에는 홈 인디케이터(34)가 포함돼 있어서, 기기 안전영역을 더한 실제 값은 58 + 안전영역 */
const PEEK_CONTENT = 58;
const useNative = Platform.OS !== 'web';

function springTo(value: Animated.Value, toValue: number) {
  Animated.spring(value, { toValue, useNativeDriver: useNative, damping: 22, stiffness: 180, mass: 0.9 }).start();
}

/**
 * 홈 하단 "스와이프하여 완료된 교환독서 확인" 시트.
 * 위로 끌어 올리면 펼쳐지고(Figma 1:14964), 아래로 끌어 내리면 접힌다. 눌러도 열리고 닫힌다.
 * 열림 상태는 홈이 갖고 있어서, 리포트 도착 팝업의 '확인하기'로도 열 수 있다.
 */
export function CompletedSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { height: frameH } = useFrame();
  const me = useMe();
  const { reports } = useReports();
  // 완료된 교환독서(내 리포트)가 하나도 없으면 하단 문구를 안내로 바꾼다
  const circles = useCircles();
  const hasDone = !!me && circles.some((c) => reports[c.id]?.byMember[me]);
  const insets = useSafeAreaInsets();

  const sheetH = frameH - insets.top - 40;
  const peek = PEEK_CONTENT + Math.max(insets.bottom, 8);
  const closedY = Math.max(0, sheetH - peek);

  const [y] = useState(() => new Animated.Value(open ? 0 : closedY));
  const latest = useLatest({ closedY, open, onOpenChange });
  // 끌기가 끝날 때 웹에서 함께 발생하는 클릭은 무시하기 위한 기록
  const [gesture] = useState(() => ({ lastDragEnd: 0 }));

  // 열림 상태나 화면 크기가 바뀌면 그 위치로 이동
  useEffect(() => {
    springTo(y, open ? 0 : closedY);
  }, [open, closedY, y]);

  const [pan] = useState(() => {
    let startY = 0;
    // 조금만(60px) 끌거나 살짝 튕겨도 그 방향으로 열리고 닫힌다
    const finish = (dy: number, vy: number) => {
      gesture.lastDragEnd = Date.now();
      const { open: wasOpen, closedY: max, onOpenChange: change } = latest.current;
      const toOpen = wasOpen ? !(dy > 60 || vy > 0.3) : dy < -60 || vy < -0.3;
      springTo(y, toOpen ? 0 : max);
      if (toOpen !== wasOpen) change(toOpen);
    };
    return PanResponder.create({
      // 세로로 끌 때만 시트가 움직이고, 가로 스크롤(카드 넘기기)은 그대로 둔다
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 8 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderGrant: () => {
        startY = latest.current.open ? 0 : latest.current.closedY;
        y.stopAnimation();
      },
      onPanResponderMove: (_, g) => {
        const max = latest.current.closedY;
        y.setValue(Math.min(max, Math.max(0, startY + g.dy)));
      },
      onPanResponderTerminationRequest: () => false,
      onPanResponderRelease: (_, g) => finish(g.dy, g.vy),
      onPanResponderTerminate: (_, g) => finish(g.dy, g.vy),
    });
  });

  // 접혀 있을 때 보이는 안내 문구는 끌어 올릴수록 사라진다
  const hintOpacity = y.interpolate({ inputRange: [closedY - 80, closedY], outputRange: [0, 1], extrapolate: 'clamp' });
  const bodyOpacity = y.interpolate({ inputRange: [0, closedY - 80], outputRange: [1, 0], extrapolate: 'clamp' });

  return (
    <Animated.View
      {...pan.panHandlers}
      style={[
        styles.sheet,
        { height: sheetH, transform: [{ translateY: y }] },
        Platform.OS === 'web' && ({ touchAction: 'none', cursor: 'grab', userSelect: 'none' } as object),
      ]}
    >
      <Pressable
        onPress={() => {
          if (Date.now() - gesture.lastDragEnd < 500) return;
          onOpenChange(!open);
        }}
        style={styles.handle}
        accessibilityRole="button"
        accessibilityLabel={open ? '완료된 교환독서 닫기' : '완료된 교환독서 확인'}
      >
        <View style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}>
          <Icon name="chevron-up" size={16} color={colors.white2} />
        </View>
        <Animated.View style={{ opacity: hintOpacity }}>
          <Txt variant="caption" color={colors.white2} style={styles.hint}>
            {hasDone ? '스와이프하여\n완료된 교환독서 확인' : '교환독서를 완료하면\n리포트가 생성됩니다'}
          </Txt>
        </Animated.View>
      </Pressable>

      <Animated.View style={[styles.body, { opacity: bodyOpacity }]} pointerEvents={open ? 'auto' : 'none'}>
        <ScrollView contentContainerStyle={{ paddingBottom: 32 + insets.bottom }} showsVerticalScrollIndicator={false}>
          <CompletedList />
        </ScrollView>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.main,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: -4 },
    elevation: 10,
  },
  handle: { alignItems: 'center', paddingTop: 10, paddingBottom: 8, minHeight: 64 },
  hint: { textAlign: 'center', marginTop: 2, lineHeight: 17 },
  body: { position: 'absolute', top: 30, left: 0, right: 0, bottom: 0 },
});
