import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import {
  Platform,
  ScrollView,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
  type ScrollViewProps,
} from 'react-native';

/**
 * 키보드가 올라와 보이는 영역이 줄어들면, 줄어든 만큼 내용을 위로 스크롤한다.
 * 키보드 바로 위에 보이던 내용이 그대로 입력창 위에 남도록(아래쪽 기준 고정) 하는 ScrollView.
 *
 * - 앱(iOS/Android): KeyboardAvoidingView·adjustResize로 ScrollView 높이가 줄어드는 것을 onLayout에서 감지
 * - 웹(모바일 브라우저): 레이아웃은 그대로이고 visualViewport만 줄어드는 경우를 감지
 */
export function KeyboardScrollView({
  ref,
  onLayout,
  onScroll,
  scrollEventThrottle,
  ...rest
}: ScrollViewProps & { ref?: Ref<ScrollViewInstance> }) {
  const inner = useRef<ScrollViewInstance>(null);
  useImperativeHandle(ref, () => inner.current as ScrollViewInstance);
  const offsetY = useRef(0);
  const height = useRef(0);

  const shiftBy = (delta: number) => {
    if (delta <= 1) return;
    const y = offsetY.current + delta;
    offsetY.current = y;
    inner.current?.scrollTo({ y, animated: false });
  };

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined' || !window.visualViewport) return;
    const vv = window.visualViewport;
    let prevVV = vv.height;
    let prevInner = window.innerHeight;
    const onResize = () => {
      // 레이아웃 높이가 그대로일 때만 처리한다(레이아웃이 줄어든 경우는 onLayout이 처리)
      if (window.innerHeight === prevInner) shiftBy(prevVV - vv.height);
      prevVV = vv.height;
      prevInner = window.innerHeight;
    };
    vv.addEventListener('resize', onResize);
    return () => vv.removeEventListener('resize', onResize);
  }, []);

  return (
    <ScrollView
      ref={inner}
      {...rest}
      scrollEventThrottle={scrollEventThrottle ?? 16}
      onScroll={(e: NativeSyntheticEvent<NativeScrollEvent>) => {
        offsetY.current = e.nativeEvent.contentOffset.y;
        onScroll?.(e);
      }}
      onLayout={(e: LayoutChangeEvent) => {
        const h = e.nativeEvent.layout.height;
        if (height.current > 0) shiftBy(height.current - h);
        height.current = h;
        onLayout?.(e);
      }}
    />
  );
}
