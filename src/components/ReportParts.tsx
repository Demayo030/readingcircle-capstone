import { Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { bookCover } from '@/data/assets';
import type { Book, Member } from '@/data/types';
import { colors, fonts, shadow } from '@/theme/tokens';
import { Avatar } from './AuthParts';
import { Icon } from './Icon';
import { Txt } from './Txt';

export { Carousel } from './Carousel';

/**
 * 리포트 작성(리포트 플로우 1:7034) 화면 조각들.
 * Figma 기준: 제목 라벨 24 Bold 회색, 안내 문구 24 Bold, 표지 264 × 437 (오른쪽 라운드 34), 간격 60
 */

// ── 아이콘 (Material 계열을 SVG로) ──
const ICONS = {
  'thumb-up':
    'M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z',
  'thumb-down':
    'M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.47-.14.73v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z',
  star: 'M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
  award:
    'M12 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zm0 2.3a4.2 4.2 0 1 1 0 8.4 4.2 4.2 0 0 1 0-8.4zM7.6 15.2V23l4.4-2.3 4.4 2.3v-7.8a8.4 8.4 0 0 1-8.8 0z',
} as const;

export type ReportIconName = keyof typeof ICONS;

export function ReportIcon({ name, size = 24, color = colors.main }: { name: ReportIconName; size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={ICONS[name]} fill={color} fillRule="evenodd" />
    </Svg>
  );
}

/** "베스트북 어워드" 라벨 + 안내 문구 */
export function StepHeading({
  icon,
  label,
  title,
  sub,
}: {
  icon: ReportIconName;
  label: string;
  title: string;
  /** 제목 아래 회색 안내 */
  sub?: string;
}) {
  return (
    <View style={styles.heading}>
      <View style={styles.labelRow}>
        <ReportIcon name={icon} size={18} />
        <Txt style={styles.label} color={colors.gray}>
          {label}
        </Txt>
      </View>
      <View>
        <Txt style={styles.title} color={colors.black}>
          {title}
        </Txt>
        {sub ? (
          <Txt variant="small" color={colors.gray} style={{ marginTop: 10 }}>
            {sub}
          </Txt>
        ) : null}
      </View>
    </View>
  );
}

// ── 별점 ──
/**
 * 0.5 단위 별점. onChange가 있으면 별 위를 누르거나 좌우로 끌어서 고른다
 * (별의 왼쪽 절반 = .5, 오른쪽 절반 = 1).
 */
export function Stars({
  value,
  onChange,
  size = 44,
  gap = 6,
  color = colors.main,
  emptyColor = '#E9E9E9',
}: {
  value: number;
  onChange?: (v: number) => void;
  size?: number;
  gap?: number;
  color?: string;
  emptyColor?: string;
}) {
  const pick = (x: number) => {
    if (!onChange) return;
    const unit = size + gap;
    const i = Math.max(0, Math.min(4, Math.floor(x / unit)));
    const within = (x - i * unit) / size;
    const v = Math.max(0.5, Math.min(5, i + (within <= 0.5 ? 0.5 : 1)));
    if (v !== value) onChange(v);
  };
  return (
    <View
      style={[
        { flexDirection: 'row', gap },
        onChange && Platform.OS === 'web' && ({ cursor: 'pointer', touchAction: 'none' } as object),
      ]}
      accessibilityRole={onChange ? 'adjustable' : undefined}
      accessibilityLabel={onChange ? `별점 ${value || 0}점` : undefined}
      accessibilityValue={{ now: value, min: 0, max: 5 }}
      accessibilityActions={onChange ? [{ name: 'increment' }, { name: 'decrement' }] : undefined}
      onAccessibilityAction={(e) => {
        if (!onChange) return;
        if (e.nativeEvent.actionName === 'increment') onChange(Math.min(5, (value || 0) + 0.5));
        if (e.nativeEvent.actionName === 'decrement') onChange(Math.max(0.5, (value || 0.5) - 0.5));
      }}
      onStartShouldSetResponder={() => !!onChange}
      onMoveShouldSetResponder={() => !!onChange}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e) => pick(e.nativeEvent.locationX)}
      onResponderMove={(e) => pick(e.nativeEvent.locationX)}
    >
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <View key={i} style={{ width: size, height: size }} pointerEvents="none">
            <ReportIcon name="star" size={size} color={emptyColor} />
            {fill > 0 && (
              <View style={[StyleSheet.absoluteFill, { width: size * fill, overflow: 'hidden' }]}>
                <ReportIcon name="star" size={size} color={color} />
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

/** 표지 카드 + 선택 체크 (책 바탕 1:7337). 체크는 고른 책에만 붙고, 넘기는 위치와는 상관없다. */
export function CoverCard({ book, checked, s }: { book: Book; checked: boolean; s: number }) {
  const w = 264 * s;
  const h = 437 * s;
  const r = 34 * s;
  return (
    <View style={{ width: w, height: h }}>
      <View style={[shadow.cover, { borderTopRightRadius: r, borderBottomRightRadius: r }]}>
        <Image
          source={bookCover(book)}
          style={{ width: w, height: h, borderTopRightRadius: r, borderBottomRightRadius: r }}
          resizeMode="cover"
          accessibilityLabel={book.title}
        />
      </View>
      {checked && <CheckDot style={{ right: -18 * s, top: -7 * s }} />}
    </View>
  );
}

/** 멤버 카드 (베스트리더 어워드 1:7356) */
export function MemberCard({ member, checked, s }: { member: Member; checked: boolean; s: number }) {
  const w = 264 * s;
  const h = 362 * s;
  return (
    <View style={{ width: w, height: h }}>
      <View
        style={[styles.memberCard, shadow.cover, { width: w, height: h, borderRadius: 20 * s, backgroundColor: member.color }]}
      >
        <Avatar id={member.id} size={84 * s} border={3} color={colors.white2} />
        <View style={{ width: 18 * s, height: 2, backgroundColor: 'rgba(251,250,250,0.6)', marginTop: 40 * s }} />
        <Txt style={{ fontFamily: fonts.bold, fontSize: 24, marginTop: 22 * s }} color={colors.white2}>
          {member.name}
        </Txt>
      </View>
      {checked && <CheckDot style={{ right: -14 * s, top: -9 * s }} />}
    </View>
  );
}

function CheckDot({ style }: { style: object }) {
  return (
    <View style={[styles.checkDot, style]}>
      <Icon name="check" size={22} color={colors.black} />
    </View>
  );
}

/** 넓은 버튼 (총평 등록 / 총평 수정 / 선택하기 …) */
export function WideButton({
  label,
  onPress,
  variant = 'fill',
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: 'fill' | 'outline' | 'soft';
  style?: object;
}) {
  const bg = variant === 'fill' ? colors.main : variant === 'soft' ? colors.grayLight : colors.white2;
  const fg = variant === 'fill' ? colors.white2 : colors.black;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.wide,
        { backgroundColor: bg },
        variant === 'outline' && { borderWidth: 1, borderColor: colors.grayMid },
        pressed && { opacity: 0.85 },
        style,
      ]}
      accessibilityRole="button"
    >
      <Txt variant="bodyBold" color={fg}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  heading: { paddingHorizontal: 16, paddingTop: 35, gap: 28 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  label: { fontFamily: fonts.bold, fontSize: 18 },
  title: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 36 },
  memberCard: { alignItems: 'center', justifyContent: 'center' },
  checkDot: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.white2,
    borderWidth: 1,
    borderColor: colors.grayMid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wide: { height: 50, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
});
