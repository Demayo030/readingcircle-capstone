import { useState } from 'react';

import { useLatest } from '@/hooks/useLatest';
import { PanResponder, Platform, StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { colors, fonts } from '@/theme/tokens';
import { Txt } from './Txt';

interface Props {
  page: number;
  total: number;
  /** 지정하면 이 페이지들(게시물이 있는 페이지)에서만 멈춘다 */
  stops?: number[];
  onChange: (page: number) => void;
}

const THUMB = 16;

/** 하단 페이지 슬라이더 (1:2288): 끌거나 눌러서 페이지 이동 */
export function PageSlider({ page, total, stops, onChange }: Props) {
  const [width, setWidth] = useState(0);
  const latest = useLatest({ onChange, total, width, stops });

  const [pan] = useState(() => {
    const toPage = (x: number) => {
      const { width: w, total: t, stops: st } = latest.current;
      if (!w) return st?.[0] ?? 1;
      const ratio = Math.min(1, Math.max(0, x / w));
      const raw = 1 + ratio * (t - 1);
      if (st && st.length) {
        return st.reduce((best, p) => (Math.abs(p - raw) < Math.abs(best - raw) ? p : best), st[0]);
      }
      return Math.round(raw);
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

  const ratio = total > 1 ? (page - 1) / (total - 1) : 0;
  const filled = ratio * width;

  return (
    <View>
      <View
        style={[styles.touch, Platform.OS === 'web' && ({ cursor: 'pointer', touchAction: 'none' } as object)]}
        onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
        accessibilityRole="adjustable"
        accessibilityLabel="페이지 이동"
        accessibilityValue={{ min: 1, max: total, now: page }}
        {...pan.panHandlers}
      >
        <View style={styles.track} pointerEvents="none" />
        <View style={[styles.fill, { width: filled }]} pointerEvents="none" />
        {stops?.map((p) => (
          <View
            key={p}
            pointerEvents="none"
            style={[styles.stop, { left: (total > 1 ? (p - 1) / (total - 1) : 0) * width - 2 }]}
          />
        ))}
        <View style={[styles.thumb, { left: filled - THUMB / 2 }]} pointerEvents="none" />
      </View>
      <Txt variant="smallBold" style={styles.label}>
        {page}/{total}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  touch: { height: 28, justifyContent: 'center' },
  track: { position: 'absolute', left: 0, right: 0, height: 3, borderRadius: 2, backgroundColor: colors.grayMid },
  fill: { position: 'absolute', left: 0, height: 3, borderRadius: 2, backgroundColor: colors.main },
  thumb: {
    position: 'absolute',
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: colors.main,
  },
  stop: { position: 'absolute', width: 4, height: 9, borderRadius: 2, backgroundColor: colors.gray, opacity: 0.6 },
  label: { fontFamily: fonts.bold, opacity: 0.7, letterSpacing: 0.84, marginTop: 2 },
});
