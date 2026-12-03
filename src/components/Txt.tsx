import { Text, type TextProps } from 'react-native';

import { colors, type } from '@/theme/tokens';

type Variant = keyof typeof type;

interface Props extends TextProps {
  variant?: Variant;
  color?: string;
}

/** 프로젝트 공통 텍스트. 커스텀 폰트는 fontWeight 대신 폰트 파일(Light/Medium/Bold)로 굵기를 고른다. */
export function Txt({ variant = 'body', color = colors.black, style, ...rest }: Props) {
  return <Text {...rest} style={[type[variant], { color }, style]} />;
}
