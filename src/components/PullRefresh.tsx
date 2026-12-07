import { Component, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Animated,
  Platform,
  RefreshControl,
  ScrollView,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  type ViewStyle,
  View,
} from 'react-native';

import { colors } from '@/theme/tokens';

interface Props {
  children: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** 당겼다 놓았을 때 (로딩 애니메이션이 끝난 뒤 호출) */
  onRefresh: () => void;
}

interface State {
  refreshing: boolean;
}

const TRIGGER = 64;
const SPIN_MS = 900;

/**
 * 아래로 당겼다 놓으면 로딩 원이 돌고 onRefresh를 부르는 스크롤 화면.
 * 앱(안드로이드·iOS)은 기본 RefreshControl, 웹(모바일 크롬)은 RefreshControl이 없어 터치로 직접 구현한다.
 */
export class PullRefresh extends Component<Props, State> {
  state: State = { refreshing: false };
  private pull = new Animated.Value(0);
  private scrollY = 0;
  private startY: number | null = null;
  private dist = 0;
  private timer: ReturnType<typeof setTimeout> | null = null;

  componentDidMount() {
    // 크롬의 '당겨서 새로고침'(페이지 전체 다시 불러오기)이 대신 실행되지 않게
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.documentElement.style.overscrollBehaviorY = 'contain';
      document.body.style.overscrollBehaviorY = 'contain';
    }
  }

  componentWillUnmount() {
    if (this.timer) clearTimeout(this.timer);
  }

  private refresh = () => {
    this.setState({ refreshing: true });
    Animated.timing(this.pull, { toValue: 56, duration: 120, useNativeDriver: false }).start();
    this.timer = setTimeout(() => {
      this.props.onRefresh();
      this.setState({ refreshing: false });
      Animated.timing(this.pull, { toValue: 0, duration: 200, useNativeDriver: false }).start();
    }, SPIN_MS);
  };

  private onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    this.scrollY = e.nativeEvent.contentOffset.y;
  };

  private onTouchStart = (pageY: number) => {
    if (this.state.refreshing) return;
    this.startY = this.scrollY <= 0 ? pageY : null;
    this.dist = 0;
  };

  private onTouchMove = (pageY: number) => {
    if (this.startY == null || this.state.refreshing) return;
    const dy = pageY - this.startY;
    if (dy <= 0 || this.scrollY > 0) {
      this.dist = 0;
      this.pull.setValue(0);
      return;
    }
    // 당길수록 덜 따라오게 (고무줄 느낌)
    this.dist = Math.min(dy * 0.5, 96);
    this.pull.setValue(this.dist);
  };

  private onTouchEnd = () => {
    if (this.startY == null || this.state.refreshing) return;
    this.startY = null;
    if (this.dist >= TRIGGER) this.refresh();
    else Animated.timing(this.pull, { toValue: 0, duration: 150, useNativeDriver: false }).start();
    this.dist = 0;
  };

  /** 웹: DOM 터치 이벤트를 직접 받는다 (RN 웹의 onTouch* 는 스크롤 영역에서 전달되지 않는 경우가 있다) */
  private bound = false;
  private bindWeb = (node: unknown) => {
    const el = node as HTMLElement | null;
    if (!el || this.bound || typeof el.addEventListener !== 'function') return;
    this.bound = true;
    el.addEventListener('touchstart', (e) => this.onTouchStart(e.touches[0].clientY), { passive: true });
    el.addEventListener('touchmove', (e) => this.onTouchMove(e.touches[0].clientY), { passive: true });
    el.addEventListener('touchend', () => this.onTouchEnd());
    el.addEventListener('touchcancel', () => this.onTouchEnd());
  };

  render() {
    const { children, contentContainerStyle } = this.props;
    if (Platform.OS !== 'web') {
      return (
        <ScrollView
          contentContainerStyle={contentContainerStyle}
          refreshControl={
            <RefreshControl
              refreshing={this.state.refreshing}
              onRefresh={this.refresh}
              tintColor={colors.ink}
              colors={[colors.ink]}
            />
          }
        >
          {children}
        </ScrollView>
      );
    }
    const opacity = this.pull.interpolate({ inputRange: [0, 24, TRIGGER], outputRange: [0, 0.4, 1], extrapolate: 'clamp' });
    const rotate = this.pull.interpolate({ inputRange: [0, 96], outputRange: ['0deg', '270deg'] });
    return (
      <View style={{ flex: 1 }} ref={this.bindWeb}>
        <Animated.View
          style={{ height: this.pull, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', opacity }}
          pointerEvents="none"
        >
          {this.state.refreshing ? (
            <ActivityIndicator color={colors.ink} />
          ) : (
            <Animated.Text style={{ fontSize: 20, color: colors.ink, transform: [{ rotate }] }}>↻</Animated.Text>
          )}
        </Animated.View>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={contentContainerStyle}
          onScroll={this.onScroll}
          scrollEventThrottle={16}
        >
          {children}
        </ScrollView>
      </View>
    );
  }
}
