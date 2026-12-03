import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/theme/tokens';
import { Icon } from './Icon';
import { Txt } from './Txt';

interface Props {
  title?: string;
  /** light: 흰 상단바(게시물·작성), main: 남색(게시판), dark: 검정(스티커 배치), clear: 투명(홈) */
  tone?: 'light' | 'main' | 'dark' | 'clear';
  onBack?: (() => void) | null;
  right?: ReactNode;
  titleBold?: boolean;
  style?: ViewStyle;
  children?: ReactNode;
}

export const TOP_BAR_HEIGHT = 60;

/** 메뉴 상단바(54:7132) */
export function TopBar({ title, tone = 'light', onBack, right, titleBold = tone !== 'main', style, children }: Props) {
  const insets = useSafeAreaInsets();
  const fg = tone === 'light' || tone === 'clear' ? colors.black : colors.white2;
  const bg =
    tone === 'light' ? colors.white2 : tone === 'main' ? colors.main : tone === 'dark' ? '#000' : 'transparent';
  const back = onBack === undefined ? () => (router.canGoBack() ? router.back() : router.replace('/')) : onBack;

  return (
    <View
      style={[
        { paddingTop: insets.top, backgroundColor: bg, overflow: 'hidden' },
        tone === 'light' && styles.border,
        style,
      ]}
    >
      {children}
      <View style={styles.row}>
        <View style={styles.side}>
          {back && (
            <Pressable onPress={back} hitSlop={12} accessibilityRole="button" accessibilityLabel="뒤로">
              <Icon name="chevron-left" size={32} color={fg} />
            </Pressable>
          )}
        </View>
        {title ? (
          <Txt variant={titleBold ? 'headerBold' : 'header'} color={fg} numberOfLines={1} style={styles.title}>
            {title}
          </Txt>
        ) : (
          <View style={{ flex: 1 }} />
        )}
        <View style={[styles.side, styles.right]}>{right}</View>
      </View>
    </View>
  );
}

/** 상단바 오른쪽 텍스트 버튼 (다음 / 완료) */
export function TopBarAction({
  label,
  enabled = true,
  onPress,
  color = colors.black,
}: {
  label: string;
  enabled?: boolean;
  onPress: () => void;
  color?: string;
}) {
  return (
    <Pressable onPress={onPress} disabled={!enabled} hitSlop={12} accessibilityRole="button">
      <Txt variant="headerBold" color={enabled ? color : colors.grayMid}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  border: { borderBottomWidth: 0.5, borderBottomColor: colors.grayMid },
  row: { height: TOP_BAR_HEIGHT, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 },
  side: { width: 72, justifyContent: 'center' },
  right: { alignItems: 'flex-end' },
  title: { flex: 1, textAlign: 'center' },
});
