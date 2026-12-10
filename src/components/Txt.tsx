import type { Ref } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  type TextInputInstance,
  type TextInputProps,
  type TextProps,
  type TextStyle,
} from 'react-native';

import { colors, fonts, type } from '@/theme/tokens';

import { useScale } from './Frame';

type Variant = keyof typeof type;

interface Props extends TextProps {
  variant?: Variant;
  color?: string;
}

/** Figma 글자 크기 범위 (로고 글꼴 제외) */
export const FONT_MIN = 10;
export const FONT_MAX = 24;

/**
 * Figma 기준 글자 크기를 화면에 맞춘다.
 * - 본문 글꼴은 10~24pt 범위로 맞추고
 * - 화면 폭 비율(useScale)만큼 레이아웃과 함께 줄인다.
 */
export function fitFont(style: TextStyle, s: number): TextStyle {
  const isLogo = style.fontFamily === fonts.logo;
  const out: { -readonly [K in keyof TextStyle]: TextStyle[K] } = { ...style };
  if (typeof style.fontSize === 'number') {
    const base = isLogo ? style.fontSize : Math.min(FONT_MAX, Math.max(FONT_MIN, style.fontSize));
    const ratio = base / style.fontSize;
    out.fontSize = base * s;
    if (typeof style.lineHeight === 'number') out.lineHeight = style.lineHeight * ratio * s;
  }
  return out;
}

/** 프로젝트 공통 텍스트. 커스텀 폰트는 fontWeight 대신 폰트 파일(Light/Medium/Bold)로 굵기를 고른다. */
export function Txt({ variant = 'body', color = colors.black, style, ...rest }: Props) {
  const s = useScale();
  const flat = StyleSheet.flatten([type[variant], { color }, koreanWrap, style]) as TextStyle;
  // 기기 '글자 크기' 설정에 따라 커지지 않도록 고정 (Figma 비율 유지)
  return <Text lineBreakStrategyIOS="hangul-word" allowFontScaling={false} {...rest} style={fitFont(flat, s)} />;
}

/** 입력칸도 Txt와 같은 규칙(10~24pt, 화면 비율, 기기 글자 크기 무시)으로 */
export function TxtInput({ style, ...rest }: TextInputProps & { ref?: Ref<TextInputInstance> }) {
  const s = useScale();
  const flat = (StyleSheet.flatten(style) ?? {}) as TextStyle;
  return <TextInput allowFontScaling={false} {...rest} style={fitFont(flat, s)} />;
}

/** 한글이 글자 단위로 끊기지 않고 어절(띄어쓰기) 단위로 자연스럽게 줄바꿈되도록 (웹) */
export const koreanWrap = Platform.OS === 'web' ? ({ wordBreak: 'keep-all', overflowWrap: 'anywhere' } as object) : null;
