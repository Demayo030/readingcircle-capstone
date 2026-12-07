import type { ComponentRef, ReactNode, Ref } from 'react';
import { images } from '@/data/assets';
import { fillImage } from '@/components/Paper';
import { Image, Pressable, StyleSheet, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';

import { useAuth } from '@/data/authStore';
import { memberById } from '@/data/seed';
import type { MemberId } from '@/data/types';
import { colors, fonts } from '@/theme/tokens';
import { Txt } from './Txt';

/** 로그인 화면(104:9767)의 밑줄 입력칸: 20px 글자 + 아래 선 */
export type InputRef = ComponentRef<typeof TextInput>;

export function UnderlineInput({
  s = 1,
  error,
  style,
  ref,
  ...rest
}: Omit<TextInputProps, 'ref'> & { s?: number; error?: boolean; ref?: Ref<InputRef> }) {
  {
    return (
      <TextInput
        ref={ref}
        placeholderTextColor="rgba(63, 58, 51, 0.7)"
        autoCapitalize="none"
        autoCorrect={false}
        {...rest}
        style={[styles.underline, { fontSize: 20 * s, height: 50 * s }, error && { borderBottomColor: colors.point }, style]}
      />
    );
  }
}

/** 입력칸 아래 안내 문구 (오류: 포인트색, 확인: 메인색) */
export function FieldHint({ text, tone = 'gray' }: { text?: string; tone?: 'gray' | 'error' | 'ok' }) {
  if (!text) return null;
  const color = tone === 'error' ? colors.point : tone === 'ok' ? colors.main : colors.gray;
  return (
    <Txt variant="small" color={color} style={{ marginTop: 6 }}>
      {text}
    </Txt>
  );
}

/** 로그인 버튼 모양의 큰 남색 버튼 */
export function PrimaryButton({
  label,
  onPress,
  disabled,
  s = 1,
  style,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  s?: number;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.primary,
        { height: 60 * s },
        disabled && { backgroundColor: colors.grayMid },
        pressed && { opacity: 0.85 },
        style,
      ]}
    >
      <Txt variant="headerBold" color={colors.white2} style={{ fontSize: 20 * s }}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** 동그란 선택 표시 (로그인 유지 등) */
export function RadioDot({ on, size = 16 }: { on: boolean; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1,
        borderColor: colors.ink,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {on && <View style={{ width: size - 6, height: size - 6, borderRadius: (size - 6) / 2, backgroundColor: colors.main }} />}
    </View>
  );
}

/**
 * 멤버 프로필 원: 사진이 있으면 사진, 없으면 회색 원. 테두리는 펜 색.
 * ring=false면 펜 색으로 채운 원(서클 화면의 멤버 점과 같은 모양)
 */
export function Avatar({
  id,
  size,
  ring = true,
  border = 3,
  color,
  children,
  withDefault = false,
}: {
  /** 사진이 없을 때 기본 프로필 사진을 보여줄지 (홈·마이페이지 등 내 프로필 자리) */
  withDefault?: boolean;
  id: MemberId;
  size: number;
  ring?: boolean;
  border?: number;
  /** 펜 색 (서클 안에서는 그 서클의 색) */
  color?: string;
  children?: ReactNode;
}) {
  const { profileOf } = useAuth();
  const m = memberById(id);
  const photo = profileOf(id).photoUri;
  const c = color ?? m.color;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: photo ? colors.grayAvatar : ring ? colors.grayAvatar : c,
        borderWidth: ring ? border : 0,
        borderColor: c,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {photo ? (
        <Image source={{ uri: photo }} style={fillImage} />
      ) : withDefault ? (
        <Image source={images.defaultAvatar} style={fillImage} />
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  underline: {
    fontFamily: fonts.medium,
    color: colors.ink,
    borderBottomWidth: 1,
    borderBottomColor: colors.ink,
    paddingHorizontal: 0,
    paddingVertical: 0,
    // 웹에서 포커스 테두리 제거
    outlineStyle: 'none',
  } as object,
  primary: {
    borderRadius: 8,
    backgroundColor: colors.main,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
