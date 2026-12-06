import { Platform, Text, type TextProps } from 'react-native';

import { colors, type } from '@/theme/tokens';

type Variant = keyof typeof type;

interface Props extends TextProps {
  variant?: Variant;
  color?: string;
}

/** 프로젝트 공통 텍스트. 커스텀 폰트는 fontWeight 대신 폰트 파일(Light/Medium/Bold)로 굵기를 고른다. */
export function Txt({ variant = 'body', color = colors.black, style, ...rest }: Props) {
  return <Text lineBreakStrategyIOS="hangul-word" {...rest} style={[type[variant], { color }, koreanWrap, style]} />;
}

/** 한글이 글자 단위로 끊기지 않고 어절(띄어쓰기) 단위로 자연스럽게 줄바꿈되도록 (웹) */
export const koreanWrap = Platform.OS === 'web' ? ({ wordBreak: 'keep-all', overflowWrap: 'anywhere' } as object) : null;
