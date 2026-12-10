import { Component } from 'react';
import { Animated, StyleSheet } from 'react-native';

import { colors, fonts } from '@/theme/tokens';

import { Txt } from './Txt';

/**
 * 화면 아래에 잠깐 떴다 사라지는 안내 (Figma '댓글작성18(업로드완료)'의 회색 알약 모양).
 * 화면이 바뀌어도 이어서 보이도록 앱 맨 위(_layout)에 한 번만 둔다.
 */
let show: ((text: string) => void) | null = null;

export function showToast(text: string) {
  show?.(text);
}

const VISIBLE_MS = 1500;

export class ToastHost extends Component<object, { text: string | null }> {
  state = { text: null as string | null };
  private opacity = new Animated.Value(0);
  private timer: ReturnType<typeof setTimeout> | null = null;

  componentDidMount() {
    show = (text) => {
      if (this.timer) clearTimeout(this.timer);
      this.setState({ text });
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
  }

  render() {
    if (!this.state.text) return null;
    return (
      <Animated.View pointerEvents="none" style={[styles.toast, { opacity: this.opacity }]}>
        <Txt style={styles.text} color={colors.white2}>
          {this.state.text}
        </Txt>
      </Animated.View>
    );
  }
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: 110,
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: 'rgba(63, 58, 51, 0.85)',
    zIndex: 900,
  },
  text: { fontFamily: fonts.medium, fontSize: 13 },
});
