import { useEffect, useMemo, useState } from 'react';
import { Animated, Image, PanResponder, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { images } from '@/data/assets';
import { completedCircles, type CompletedCircle } from '@/data/completed';
import { memberById } from '@/data/seed';
import { useLatest } from '@/hooks/useLatest';
import { colors, fonts, radius } from '@/theme/tokens';
import { useFrame, useScale } from './Frame';
import { Icon } from './Icon';
import { notify } from './notify';
import { Txt } from './Txt';

const PEEK = 92;
const useNative = Platform.OS !== 'web';

function springTo(value: Animated.Value, toValue: number) {
  Animated.spring(value, { toValue, useNativeDriver: useNative, damping: 22, stiffness: 180, mass: 0.9 }).start();
}

/**
 * 홈 하단 "스와이프하여 완료된 교환독서 확인" 시트.
 * 위로 끌어 올리면 펼쳐지고(Figma 1:14964), 아래로 끌어 내리면 접힌다. 눌러도 열리고 닫힌다.
 */
export function CompletedSheet() {
  const { height: frameH } = useFrame();
  const insets = useSafeAreaInsets();
  const s = useScale();

  const sheetH = frameH - insets.top - 40;
  const peek = PEEK + insets.bottom;
  const closedY = Math.max(0, sheetH - peek);

  const [open, setOpen] = useState(false);
  const [y] = useState(() => new Animated.Value(closedY));
  const latest = useLatest({ closedY, open, setOpen });

  // 화면 크기가 바뀌면 현재 상태 위치로 맞춘다
  useEffect(() => {
    y.setValue(open ? 0 : closedY);
  }, [closedY, open, y]);

  const animateTo = (toOpen: boolean) => {
    setOpen(toOpen);
    springTo(y, toOpen ? 0 : closedY);
  };

  // 끌기가 끝날 때 웹에서 함께 발생하는 클릭은 무시하기 위한 기록
  const [gesture] = useState(() => ({ lastDragEnd: 0 }));

  const [pan] = useState(() => {
    let startY = 0;
    const settle = (toOpen: boolean) => {
      latest.current.setOpen(toOpen);
      springTo(y, toOpen ? 0 : latest.current.closedY);
    };
    // 조금만(60px) 끌거나 살짝 튕겨도 그 방향으로 열리고 닫힌다
    const finish = (dy: number, vy: number) => {
      gesture.lastDragEnd = Date.now();
      const wasOpen = latest.current.open;
      settle(wasOpen ? !(dy > 60 || vy > 0.3) : dy < -60 || vy < -0.3);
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
        Platform.OS === 'web' && ({ touchAction: 'none', cursor: 'grab' } as object),
      ]}
    >
      <Pressable
        onPress={() => {
          if (Date.now() - gesture.lastDragEnd < 500) return;
          animateTo(!open);
        }}
        style={styles.handle}
        accessibilityRole="button"
        accessibilityLabel={open ? '완료된 교환독서 닫기' : '완료된 교환독서 확인'}
      >
        <View style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}>
          <Icon name="chevron-up" size={16} color={colors.white} />
        </View>
        <Animated.View style={{ opacity: hintOpacity }}>
          <Txt variant="caption" color={colors.white} style={styles.hint}>
            {'스와이프하여\n완료된 교환독서 확인'}
          </Txt>
        </Animated.View>
      </Pressable>

      <Animated.View style={[styles.body, { opacity: bodyOpacity }]} pointerEvents={open ? 'auto' : 'none'}>
        <CompletedList scale={s} />
      </Animated.View>
    </Animated.View>
  );
}

function CompletedList({ scale: s }: { scale: number }) {
  const { width } = useFrame();
  const [sort, setSort] = useState<'recent' | 'created'>('recent');
  const list = useMemo(
    () =>
      [...completedCircles].sort((a, b) =>
        sort === 'recent' ? b.endedAt.localeCompare(a.endedAt) : a.createdAt.localeCompare(b.createdAt),
      ),
    [sort],
  );

  const cardW = Math.min(335 * s, width - 80);
  const gap = 18;

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.header}>
        <Txt style={[styles.title, { fontSize: 28 * s }]} color={colors.white}>
          완료된 교환독서<Txt style={[styles.titleCount, { fontSize: 28 * s }]} color={colors.white}>({list.length})</Txt>
        </Txt>
        <View style={styles.sortRow}>
          {(['recent', 'created'] as const).map((k, i) => (
            <View key={k} style={styles.sortItem}>
              {i > 0 && <View style={styles.sortDivider} />}
              <Pressable onPress={() => setSort(k)} hitSlop={8} accessibilityRole="button" accessibilityState={{ selected: sort === k }}>
                <Txt
                  variant={sort === k ? 'smallBold' : 'small'}
                  color={sort === k ? colors.white : 'rgba(251,251,242,0.6)'}
                >
                  {k === 'recent' ? '최신순' : '생성순'}
                </Txt>
              </Pressable>
            </View>
          ))}
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={cardW + gap}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: (width - cardW) / 2, gap }}
        style={{ flexGrow: 0 }}
      >
        {list.map((c) => (
          <CompletedCard key={c.id} circle={c} width={cardW} scale={s} />
        ))}
      </ScrollView>
    </View>
  );
}

/** 봉투에 꽂힌 서클 표지 카드 */
function CompletedCard({ circle, width, scale: s }: { circle: CompletedCircle; width: number; scale: number }) {
  const envH = width * 0.67;
  const coverW = width * 0.83;
  const coverH = width * 0.95;
  const top = 0;
  return (
    <Pressable
      style={{ width, alignItems: 'center' }}
      onPress={() =>
        notify(circle.reportReady ? `${circle.name} 리포트 보기는 다음 단계에서 연결돼요.` : '모든 멤버가 리포트를 작성하면 확인할 수 있어요.')
      }
      accessibilityRole="button"
      accessibilityLabel={`${circle.name}, ${circle.period}, ${circle.reportReady ? '리포트 도착' : '리포트 생성 중'}`}
    >
      <View style={{ width, height: coverH * 0.42 + envH }}>
        {/* 봉투 뒷면 */}
        <View style={[styles.envBack, { top: coverH * 0.42 - 20, width, height: 60 }]} />
        {/* 봉투에서 나온 표지 */}
        <Image
          source={images.circleCover}
          style={[styles.envCover, { top, left: (width - coverW) / 2, width: coverW, height: coverH }]}
          resizeMode="cover"
        />
        {/* 봉투 앞면(V자 주머니) */}
        <Svg width={width} height={envH} style={{ position: 'absolute', top: coverH * 0.42 }}>
          <Path
            d={`M8 0 L${width / 2} ${envH * 0.52} L${width - 8} 0 Q${width} 0 ${width} 10 L${width} ${envH - 6} Q${width} ${envH} ${width - 6} ${envH} L6 ${envH} Q0 ${envH} 0 ${envH - 6} L0 10 Q0 0 8 0 Z`}
            fill="#F8F7EE"
          />
          <Path d={`M8 0 L${width / 2} ${envH * 0.52} L${width - 8} 0`} stroke="rgba(63,58,51,0.08)" strokeWidth={2} fill="none" />
        </Svg>
        <Txt
          style={[styles.envText, { fontSize: 22 * s, lineHeight: 30 * s, right: 18, bottom: 14 }]}
          color={circle.reportReady ? colors.main : '#9AA0C4'}
        >
          {circle.reportReady ? '리포트\n도착!' : '리포트\n생성중 ...'}
        </Txt>
      </View>

      <Txt variant="headerBold" color={colors.white} style={{ marginTop: 18, fontSize: 22 }}>
        {circle.name}
      </Txt>
      <Txt variant="body" color={colors.white} style={{ marginTop: 8 }}>
        {circle.period}
      </Txt>
      <View style={styles.dots}>
        {circle.memberIds.map((id, i) => (
          <View
            key={id}
            style={[styles.dot, { backgroundColor: memberById(id).color, marginLeft: i === 0 ? 0 : -8 }]}
          />
        ))}
      </View>
      <View style={styles.bookDivider} />
      {circle.books.map((b) => (
        <Txt key={b.title} variant="caption" color={colors.white} style={{ lineHeight: 17 }}>
          {b.title} - {b.author}
        </Txt>
      ))}
    </Pressable>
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
  body: { position: 'absolute', top: 36, left: 0, right: 0, bottom: 0 },
  header: { paddingHorizontal: 32, marginBottom: 22 },
  title: { fontFamily: fonts.bold },
  titleCount: { fontFamily: fonts.light },
  sortRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  sortItem: { flexDirection: 'row', alignItems: 'center' },
  sortDivider: { width: 1, height: 12, backgroundColor: 'rgba(251,251,242,0.6)', marginHorizontal: 10 },
  envBack: { position: 'absolute', left: 0, borderTopLeftRadius: 14, borderTopRightRadius: 14, backgroundColor: '#DEDDD6' },
  envCover: {
    position: 'absolute',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  envText: { position: 'absolute', fontFamily: fonts.bold, textAlign: 'right' },
  dots: { flexDirection: 'row', marginTop: 12 },
  dot: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: colors.white },
  bookDivider: { width: 18, height: 1, backgroundColor: 'rgba(251,251,242,0.6)', marginTop: 16, marginBottom: 10 },
});
