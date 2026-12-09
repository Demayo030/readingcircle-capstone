import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { colors, shadow } from '@/theme/tokens';
import type { Emotion, PostType } from '@/data/types';
import { Icon } from './Icon';

export const EMOTIONS: { key: Emotion; label: string }[] = [
  { key: 'fun', label: '재밌어요' },
  { key: 'surprised', label: '놀랐어요' },
  { key: 'sad', label: '슬퍼요' },
  { key: 'angry', label: '화나요' },
  { key: 'frustrated', label: '답답해요' },
];

const W = colors.white2;
const line = { stroke: W, strokeWidth: 2.6, strokeLinecap: 'round' as const, fill: 'none' };

function FaceFeatures({ emotion }: { emotion: Emotion }) {
  switch (emotion) {
    case 'fun':
      return (
        <>
          <Path d="M18.5 27 Q22 22 25.5 27" {...line} />
          <Path d="M34.5 27 Q38 22 41.5 27" {...line} />
          <Path d="M22.5 34 Q30 46 37.5 34 Z" fill={W} />
        </>
      );
    case 'surprised':
      return (
        <>
          <Path d="M18 21 Q22 18.5 26 21" {...line} strokeWidth={2} />
          <Path d="M34 21 Q38 18.5 42 21" {...line} strokeWidth={2} />
          <Ellipse cx={22.5} cy={27.5} rx={2} ry={3} fill={W} />
          <Ellipse cx={37.5} cy={27.5} rx={2} ry={3} fill={W} />
          <Ellipse cx={30} cy={39} rx={4} ry={5} stroke={W} strokeWidth={2.4} fill="none" />
        </>
      );
    case 'sad':
      return (
        <>
          <Path d="M17.5 24 L25 20.5" {...line} strokeWidth={2.2} />
          <Path d="M35 20.5 L42.5 24" {...line} strokeWidth={2.2} />
          <Ellipse cx={22.5} cy={28.5} rx={1.9} ry={2.8} fill={W} />
          <Ellipse cx={37.5} cy={28.5} rx={1.9} ry={2.8} fill={W} />
          <Path d="M40 31 Q42.5 35 40 36.5 Q37.5 35 40 31 Z" fill={W} />
          <Path d="M25 41 Q30 36.5 35 41" {...line} />
        </>
      );
    case 'angry':
      return (
        <>
          <Path d="M17.5 21.5 L26 25.5" {...line} />
          <Path d="M42.5 21.5 L34 25.5" {...line} />
          <Ellipse cx={23} cy={29.5} rx={1.9} ry={2.8} fill={W} />
          <Ellipse cx={37} cy={29.5} rx={1.9} ry={2.8} fill={W} />
          <Path d="M24 41.5 Q30 36 36 41.5" {...line} />
        </>
      );
    case 'frustrated':
      return (
        <>
          <Path d="M17.5 23 L26 23" {...line} />
          <Path d="M34 23 L42.5 23" {...line} />
          <Path d="M19.5 28.5 L25.5 28.5" {...line} strokeWidth={2.2} />
          <Path d="M34.5 28.5 L40.5 28.5" {...line} strokeWidth={2.2} />
          <Path d="M23.5 39 L36.5 39" {...line} />
        </>
      );
  }
}

/** 댓글 스티커: 멤버 색 원 + 감정 표정 */
export function FaceSticker({ color, emotion, size = 66 }: { color: string; emotion: Emotion; size?: number }) {
  return (
    <View style={[{ width: size, height: size, borderRadius: size / 2 }, shadow.sticker]}>
      <Svg width={size} height={size} viewBox="0 0 60 60">
        <Circle cx={30} cy={30} r={28} fill={color} stroke={W} strokeWidth={2.6} />
        <FaceFeatures emotion={emotion} />
      </Svg>
    </View>
  );
}

const typeIcon = { question: 'chat', vote: 'archive', link: 'attachment' } as const;

/** 질문/투표/링크 스티커: 멤버 색 둥근 사각형 + 아이콘 */
export function TypeSticker({ color, type, size = 65 }: { color: string; type: Exclude<PostType, 'comment'>; size?: number }) {
  return (
    <View
      style={[
        styles.square,
        { width: size, height: size, backgroundColor: color, borderWidth: Math.max(2, size * 0.046) },
        shadow.sticker,
      ]}
    >
      <Icon name={typeIcon[type]} size={size * 0.56} color={W} />
    </View>
  );
}

export function PostSticker({
  color,
  type,
  emotion,
  size,
}: {
  color: string;
  type: PostType;
  emotion?: Emotion;
  size: number;
}) {
  if (type === 'comment') return <FaceSticker color={color} emotion={emotion ?? 'fun'} size={size * 1.02} />;
  return <TypeSticker color={color} type={type} size={size} />;
}

const styles = StyleSheet.create({
  square: {
    borderRadius: 8,
    borderColor: W,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
