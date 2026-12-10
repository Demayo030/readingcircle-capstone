import { Component } from 'react';
import { Animated, Keyboard, Platform, StyleSheet, type EmitterSubscription } from 'react-native';

import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { colors, fonts } from '@/theme/tokens';

import { Txt } from './Txt';

/**
 * 화면 아래에 잠깐 떴다 사라지는 안내 (Figma '댓글작성18(업로드완료)'의 회색 알약 모양).
 * 화면이 바뀌어도 이어서 보이도록 앱 맨 위(_layout)에 한 번만 둔다.
 */
type ToastPlace = 'bottom' | 'top';
let show: ((text: string, place: ToastPlace) => void) | null = null;

/**
 * place: 'bottom'(기본) 화면 아래 / 'top' 상단바 바로 아래.
 * 입력창·키보드 바로 위에 새 내용이 생기는 경우(답글 작성)에는 그 내용을 가리지 않도록 'top'을 쓴다.
 */
export function showToast(text: string, place: ToastPlace = 'bottom') {
  show?.(text, place);
}

const VISIBLE_MS = 1500;

export class ToastHost extends Component<object, { text: string | null; kb: number; place: ToastPlace }> {
  state = { text: null as string | null, kb: 0, place: 'bottom' as ToastPlace };
  private subs: EmitterSubscription[] = [];
  private offWeb: (() => void) | null = null;
  private opacity = new Animated.Value(0);
  private timer: ReturnType<typeof setTimeout> | null = null;

  componentDidMount() {
    // 키보드가 올라와 있으면 토스트를 키보드(와 입력창) 위로 올린다
    if (Platform.OS === 'web') {
      const vv = typeof window !== 'undefined' ? window.visualViewport : null;
      if (vv) {
        const onResize = () => this.setState({ kb: Math.max(0, window.innerHeight - vv.height - vv.offsetTop) });
        vv.addEventListener('resize', onResize);
        this.offWeb = () => vv.removeEventListener('resize', onResize);
      }
    } else {
      const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
      const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
      this.subs = [
        Keyboard.addListener(showEvt, (e) => this.setState({ kb: e.endCoordinates.height })),
        Keyboard.addListener(hideEvt, () => this.setState({ kb: 0 })),
      ];
    }
    show = (text, place) => {
      if (this.timer) clearTimeout(this.timer);
      this.setState({ text, place });
      Animated.timing(this.opacity, { toValue: 1, duration: 150, useNativeDriver: false }).start();
      this.timer = setTimeout(() => {
        Animated.timing(this.opacity, { toValue: 0, duration: 250, useNativeDriver: false }).start(() =>
          this.setState({ text: null }),
        );
      }, VISIBLE_MS);
    };
  }

  componentWillUnmount() {
    show = null;
    if (this.timer) clearTimeout(this.timer);
    this.subs.forEach((sub) => sub.remove());
    this.offWeb?.();
  }

  render() {
    if (!this.state.text) return null;
    const { kb, place } = this.state;
    return (
      <SafeAreaInsetsContext.Consumer>
        {(insets) => (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.toast,
              { opacity: this.opacity },
              place === 'top' ? { top: (insets?.top ?? 0) + 72 } : { bottom: kb > 0 ? kb + 84 : 110 },
            ]}
          >
            <Txt style={styles.text} color={colors.white2}>
              {this.state.text}
            </Txt>
          </Animated.View>
        )}
      </SafeAreaInsetsContext.Consumer>
    );
  }
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: 'rgba(63, 58, 51, 0.85)',
    zIndex: 900,
  },
  text: { fontFamily: fonts.medium, fontSize: 13 },
});
