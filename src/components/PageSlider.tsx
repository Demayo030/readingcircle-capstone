import { useState } from 'react';
import { PanResponder, Platform, StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { useLatest } from '@/hooks/useLatest';
import { colors, fonts } from '@/theme/tokens';
import { Txt } from './Txt';

interface Props {
  page: number;
  /** 게시물이 있는 페이지(오름차순). 슬라이더는 이 페이지들에서만 멈춘다. */
  stops: number[];
  onChange: (page: number) => void;
}

const THUMB = 16;

/**
 * 하단 페이지 슬라이더.
 * 책의 총 쪽수는 모르므로, 왼쪽 끝 = 게시물이 있는 가장 앞 페이지, 오른쪽 끝 = 가장 뒤 페이지.
 * 예) 1, 293, 400쪽에 게시물이 있으면 [1 ---- 293 --- 400]
 */
export function PageSlider({ page, stops, onChange }: Props) {
  const [width, setWidth] = useState(0);
  const latest = useLatest({ onChange, width, stops });

  const min = stops[0] ?? 1;
  const max = stops[stops.length - 1] ?? 1;
  const pos = (p: number) => (max > min ? (p - min) / (max - min) : 0.5);

  const [pan] = useState(() => {
    const toPage = (x: number) => {
      const { width: w, stops: st } = latest.current;
      if (!st.length) return 1;
      const lo = st[0];
      const hi = st[st.length - 1];
      if (!w || hi === lo) return lo;
      const raw = lo + Math.min(1, Math.max(0, x / w)) * (hi - lo);
      return st.reduce((best, p) => (Math.abs(p - raw) < Math.abs(best - raw) ? p : best), st[0]);
    };
    let startX = 0;
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        startX = e.nativeEvent.locationX;
        latest.current.onChange(toPage(startX));
      },
      // locationX가 썸 위에서 흔들리지 않도록 시작점 + 이동량으로 계산
      onPanResponderMove: (_, g) => latest.current.onChange(toPage(startX + g.dx)),
    });
  });

  const filled = pos(page) * width;

  return (
    <View>
      <View
        style={[styles.touch, Platform.OS === 'web' && ({ cursor: 'pointer', touchAction: 'none' } as object)]}
        onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
        accessibilityRole="adjustable"
        accessibilityLabel="페이지 이동"
        accessibilityValue={{ min, max, now: page }}
        {...pan.panHandlers}
      >
        <View style={styles.track} pointerEvents="none" />
        <View style={[styles.fill, { width: filled }]} pointerEvents="none" />
        {stops.map((p) => (
          <View key={p} pointerEvents="none" style={[styles.stop, { left: pos(p) * width - 2 }]} />
        ))}
        <View style={[styles.thumb, { left: filled - THUMB / 2 }]} pointerEvents="none" />
      </View>
      <View style={styles.labels} pointerEvents="none">
        <Txt variant="captionBold" color={colors.gray}>
          p.{min}
        </Txt>
        <Txt variant="smallBold" style={styles.current}>
          {page}쪽
        </Txt>
        <Txt variant="captionBold" color={colors.gray}>
          p.{max}
        </Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  touch: { height: 28, justifyContent: 'center' },
  track: { position: 'absolute', left: 0, right: 0, height: 3, borderRadius: 2, backgroundColor: colors.grayMid },
  fill: { position: 'absolute', left: 0, height: 3, borderRadius: 2, backgroundColor: colors.main },
  stop: { position: 'absolute', width: 4, height: 9, borderRadius: 2, backgroundColor: colors.gray, opacity: 0.6 },
  thumb: {
    position: 'absolute',
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: colors.main,
  },
  labels: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 },
  current: { fontFamily: fonts.bold, opacity: 0.7, letterSpacing: 0.84 },
});
