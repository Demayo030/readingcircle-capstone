import { useSyncExternalStore, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, fonts } from '@/theme/tokens';

import { useScale } from './Frame';
import { Txt } from './Txt';

/**
 * 앱 공통 팝업 모양 (모든 팝업이 같이 쓴다)
 * - 바탕 어둡기 · 카드 모서리 · 그림자
 * - 제목 Bold 20 검정 / 본문 Medium 15 짙은 회색 / 항목 Medium 16 / 버튼 Bold 16
 * - '닫기'는 맨 아래 왼쪽, Medium 15 회색
 */
export const POPUP = {
  dim: 'rgba(0,0,0,0.35)',
  radius: 16,
  shadow: {
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 8,
  },
  title: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 28, color: colors.black },
  message: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, color: colors.dark },
  button: { fontFamily: fonts.bold, fontSize: 16, color: colors.black },
} as const;

/**
 * 앱 공통 팝업 카드.
 * Figma '이미지 등록' 팝업(81:13976)을 기준으로 한다:
 * 316 폭, #FBFAFA, 모서리 23, 그림자 0 0 4 rgba(0,0,0,.25),
 * 제목 Bold 20 (위 31 · 왼쪽 27), 항목 Medium 16 (줄 간격 43).
 */
export function DialogCard({ title, message, children }: { title: string; message?: string; children: ReactNode }) {
  const s = useScale();
  return (
    <View style={[styles.card, { width: 316 * s, paddingTop: 31 * s, paddingHorizontal: 27 * s, paddingBottom: 18 * s }]}>
      <Txt style={styles.title}>{title}</Txt>
      {!!message && <Txt style={[styles.message, { marginTop: 12 * s }]}>{message}</Txt>}
      <View style={{ marginTop: (message ? 18 : 22) * s }}>{children}</View>
    </View>
  );
}

/** 팝업 카드의 한 줄 항목 (예: 앨범에서 사진 선택 / 사진 촬영) */
export function DialogItem({
  label,
  onPress,
  color = colors.black,
  bold,
}: {
  label: string;
  onPress: () => void;
  color?: string;
  bold?: boolean;
}) {
  const s = useScale();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [{ height: 43 * s, justifyContent: 'center' }, pressed && { opacity: 0.5 }]}
      accessibilityRole="button"
    >
      <Txt style={{ fontFamily: bold ? fonts.bold : fonts.medium, fontSize: 16 }} color={color}>
        {label}
      </Txt>
    </Pressable>
  );
}

/**
 * 팝업 바깥(어두운 부분)을 누르면 닫히게 하는 바닥 층. 팝업 바탕의 첫 자식으로 둔다.
 * 카드 안을 누른 터치는 카드의 부모로만 올라가므로 이 층(형제)에는 닿지 않는다.
 */
export function DismissLayer({ onPress, label = '팝업 닫기' }: { onPress: () => void; label?: string }) {
  return <Pressable style={StyleSheet.absoluteFill} onPress={onPress} accessibilityRole="button" accessibilityLabel={label} />;
}

/** 화면 위에 카드를 띄우는 바탕. 앱 전체에서 팝업은 바깥을 누르면 닫힌다 (닫기 버튼 없음) */
export function DialogBackdrop({ onDismiss, children, label }: { onDismiss?: () => void; children: ReactNode; label?: string }) {
  return (
    <View style={styles.backdrop}>
      {onDismiss && <DismissLayer onPress={onDismiss} label={label} />}
      {children}
    </View>
  );
}

/** 팝업 맨 아래 '닫기' (모든 팝업 공통: 왼쪽 정렬, 회색). 바깥(어두운 부분)을 눌러도 닫힌다 */
export function CloseRow({
  onPress,
  label = '닫기',
  light,
  left,
}: {
  onPress: () => void;
  label?: string;
  light?: boolean;
  /** 기본은 왼쪽 정렬. false면 가운데 */
  left?: boolean;
}) {
  const alignLeft = left !== false;
  const s = useScale();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        { alignSelf: 'stretch', height: 44 * s, alignItems: alignLeft ? 'flex-start' : 'center', justifyContent: 'center' },
        pressed && { opacity: 0.5 },
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Txt style={{ fontFamily: fonts.medium, fontSize: 15 }} color={light ? colors.white2 : colors.gray}>
        {label}
      </Txt>
    </Pressable>
  );
}

// ── 어디서든 띄울 수 있는 안내/확인 팝업 ──

export interface DialogAction {
  label: string;
  onPress?: () => void;
  tone?: 'default' | 'danger' | 'cancel' | 'primary';
}

interface DialogState {
  title: string;
  message?: string;
  actions: DialogAction[];
}

let current: DialogState | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function showDialog(d: DialogState) {
  current = d;
  emit();
}

function close() {
  current = null;
  emit();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const toneColor = (tone: DialogAction['tone']) =>
  tone === 'danger' ? colors.required : tone === 'cancel' ? colors.gray : tone === 'primary' ? colors.main : colors.black;

/** 루트에 한 번 놓아두면 showDialog로 띄운 팝업을 그린다 */
export function DialogHost() {
  const d = useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
  if (!d) return null;
  const cancel = d.actions.find((a) => a.tone === 'cancel');
  const dismiss = () => {
    close();
    cancel?.onPress?.();
  };
  return (
    <DialogBackdrop onDismiss={dismiss}>
      <DialogCard title={d.title} message={d.message}>
        {d.actions
          .filter((a) => a.tone !== 'cancel')
          .map((a) => (
            <DialogItem
              key={a.label}
              label={a.label}
              color={toneColor(a.tone)}
              bold={a.tone === 'danger' || a.tone === 'primary'}
              onPress={() => {
                close();
                a.onPress?.();
              }}
            />
          ))}
        <CloseRow
          onPress={() => {
            close();
            cancel?.onPress?.();
          }}
        />
      </DialogCard>
    </DialogBackdrop>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: POPUP.dim,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  card: { backgroundColor: colors.white2, borderRadius: POPUP.radius, ...POPUP.shadow },
  title: POPUP.title,
  message: POPUP.message,
});
