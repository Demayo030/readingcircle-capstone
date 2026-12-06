import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';

/**
 * 가로 캐러셀: 손을 떼면 가장 가까운 항목이 가운데에 딱 멈춘다.
 * - 앱: snapToInterval
 * - 웹: react-native-web이 snapToInterval을 지원하지 않아 CSS scroll-snap(center)으로 같은 효과를 낸다
 * 가운데 항목을 누르면 onPressActive, 옆 항목을 누르면 그 항목으로 넘어간다.
 */
export function Carousel<T extends { id: string }>({
  items,
  index,
  onIndex,
  width,
  itemWidth,
  gap,
  renderItem,
  onPressActive,
  padTop = 10,
  padBottom = 18,
  itemLabel,
}: {
  items: T[];
  index: number;
  onIndex: (i: number) => void;
  width: number;
  itemWidth: number;
  gap: number;
  renderItem: (item: T, active: boolean) => ReactNode;
  onPressActive?: (item: T) => void;
  padTop?: number;
  padBottom?: number;
  itemLabel?: (item: T) => string;
}) {
  const ref = useRef<ScrollViewInstance>(null);
  const step = itemWidth + gap;
  const [first] = useState(index);
  const web = Platform.OS === 'web';

  useEffect(() => {
    if (first > 0) setTimeout(() => ref.current?.scrollTo({ x: first * step, animated: false }), 0);
  }, [first, step]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / step);
    const clamped = Math.max(0, Math.min(items.length - 1, i));
    if (clamped !== index) onIndex(clamped);
  };

  return (
    <ScrollView
      ref={ref}
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={step}
      decelerationRate="fast"
      disableIntervalMomentum
      onScroll={onScroll}
      scrollEventThrottle={16}
      style={web ? ({ scrollSnapType: 'x mandatory' } as object) : undefined}
      contentContainerStyle={{ paddingHorizontal: (width - itemWidth) / 2, gap, paddingTop: padTop, paddingBottom: padBottom }}
    >
      {items.map((it, i) => (
        <View key={it.id} style={web ? ({ scrollSnapAlign: 'center', scrollSnapStop: 'always' } as object) : undefined}>
          <Pressable
            onPress={() => (i === index && onPressActive ? onPressActive(it) : ref.current?.scrollTo({ x: i * step, animated: true }))}
            accessibilityRole="button"
            accessibilityState={{ selected: i === index }}
            accessibilityLabel={itemLabel?.(it)}
          >
            {renderItem(it, i === index)}
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}
