import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FieldHint, PrimaryButton, RadioDot, UnderlineInput, type InputRef } from '@/components/AuthParts';
import { useScale } from '@/components/Frame';
import { confirmAsk, notify } from '@/components/notify';
import { Paper } from '@/components/Paper';
import { Txt } from '@/components/Txt';
import { DEMO_PASSWORD, useAuth } from '@/data/authStore';
import { useChat } from '@/data/chatStore';
import { useClub } from '@/data/clubStore';
import { members } from '@/data/seed';
import { useReports } from '@/data/reportStore';
import { useStore } from '@/data/store';
import { colors, fonts, radius } from '@/theme/tokens';

/** 소셜 로그인 자리 (Figma 원본 아이콘은 내보내서 교체 예정 — 지금은 같은 크기의 원) */
const SOCIAL = [
  { key: 'naver', label: 'N', bg: '#03C75A', fg: '#FFFFFF', name: '네이버' },
  { key: 'kakao', label: 'K', bg: '#FEE500', fg: '#3C1E1E', name: '카카오' },
  { key: 'google', label: 'G', bg: '#FFFFFF', fg: '#3F3A33', name: '구글' },
  { key: 'apple', label: 'A', bg: '#FFFFFF', fg: '#000000', name: '애플' },
  { key: 'x', label: 'X', bg: '#000000', fg: '#FFFFFF', name: 'X' },
];

/** 신규사용자_첫화면 (104:9767) = 로그인 */
export default function Login() {
  const s = useScale();
  const insets = useSafeAreaInsets();
  const { signIn, signInDemo } = useAuth();
  const { resetDemo: resetPosts } = useStore();
  const { resetReports } = useReports();
  const { resetChat } = useChat();
  const { resetClub } = useClub();
  const resetDemo = () => {
    resetPosts();
    resetReports();
    resetChat();
    resetClub();
  };
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [keep, setKeep] = useState(true);
  const [error, setError] = useState<string>();
  const pwRef = useRef<InputRef>(null);

  const submit = () => {
    const err = signIn(id, pw, keep);
    if (err) {
      setError(err);
      return;
    }
    router.replace('/home');
  };

  const confirmReset = () =>
    confirmAsk(
      '예시 데이터로 초기화',
      '작성한 댓글·답글·투표·리포트·채팅·새 서클·공지를 지우고 예시 데이터로 되돌릴까요?',
      '초기화',
      resetDemo,
      'danger',
    );

  return (
    <Paper>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingTop: insets.top + 96 * s,
            paddingBottom: insets.bottom + 24,
            paddingHorizontal: 16,
            flexGrow: 1,
          }}
        >
          <Txt variant="title" color={colors.ink} style={{ fontFamily: fonts.medium, fontSize: 24 * s, lineHeight: 34 * s }}>
            친구들과 함께하는 교환독서,
          </Txt>
          <Txt variant="logo" color={colors.ink} style={{ fontSize: 36 * s, lineHeight: 50 * s, marginTop: 4 * s }}>
            Reading Circle
          </Txt>

          <View style={{ marginTop: 88 * s, gap: 10 * s }}>
            <UnderlineInput
              s={s}
              value={id}
              onChangeText={(t) => {
                setId(t);
                setError(undefined);
              }}
              placeholder="아이디를 입력해주세요."
              returnKeyType="next"
              onSubmitEditing={() => pwRef.current?.focus()}
              accessibilityLabel="아이디"
            />
            <UnderlineInput
              ref={pwRef}
              s={s}
              value={pw}
              onChangeText={(t) => {
                setPw(t);
                setError(undefined);
              }}
              placeholder="비밀번호를 입력해주세요."
              secureTextEntry
              returnKeyType="done"
              onSubmitEditing={submit}
              accessibilityLabel="비밀번호"
            />
          </View>

          <Pressable
            onPress={() => setKeep((k) => !k)}
            style={[styles.keep, { marginTop: 16 * s }]}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: keep }}
            hitSlop={8}
          >
            <RadioDot on={keep} />
            <Txt variant="body" color={colors.ink}>
              로그인 유지
            </Txt>
          </Pressable>
          <FieldHint text={error} tone="error" />

          <PrimaryButton label="로그인" onPress={submit} s={s} style={{ marginTop: (error ? 12 : 20) * s }} />

          <View style={[styles.links, { marginTop: 16 * s }]}>
            <Pressable onPress={() => router.push('/signup')} hitSlop={8} accessibilityRole="link">
              <Txt variant="body" color={colors.ink}>
                회원가입
              </Txt>
            </Pressable>
            <View style={styles.vbar} />
            <Pressable
              onPress={() => notify('서버가 없는 시연 버전이라 계정 찾기는 지원하지 않아요.\n시연 계정 비밀번호는 1234예요.')}
              hitSlop={8}
              accessibilityRole="link"
            >
              <Txt variant="body" color={colors.ink}>
                계정 찾기
              </Txt>
            </Pressable>
          </View>

          <View style={[styles.orRow, { marginTop: 56 * s }]}>
            <View style={styles.orLine} />
            <Txt variant="body" color={colors.ink} style={{ opacity: 0.6, marginHorizontal: 24 }}>
              OR
            </Txt>
            <View style={styles.orLine} />
          </View>
          <View style={[styles.social, { marginTop: 36 * s, gap: 12.5 * s }]}>
            {SOCIAL.map((x) => (
              <Pressable
                key={x.key}
                onPress={() =>
                  notify(`${x.name} 로그인은 시연 버전에서 지원하지 않아요.\n아이디로 로그인하거나 회원가입해 주세요.`)
                }
                accessibilityRole="button"
                accessibilityLabel={`${x.name}로 로그인`}
                style={[styles.socialBtn, { width: 59 * s, height: 59 * s, borderRadius: 30 * s, backgroundColor: x.bg }]}
              >
                <Txt variant="headerBold" color={x.fg} style={{ fontSize: 22 * s }}>
                  {x.label}
                </Txt>
              </Pressable>
            ))}
          </View>

          <View style={{ flex: 1, minHeight: 32 }} />

          {/* 시연용: 예시 멤버로 바로 입장 */}
          <Txt variant="caption" color={colors.gray} style={{ textAlign: 'center' }}>
            {`시연 계정  ${DEMO_IDS.join(' · ')}\n비밀번호 ${DEMO_PASSWORD}`}
          </Txt>
          <View style={styles.demoRow}>
            {members
              .filter((m) => DEMO_IDS.includes(m.id))
              .map((m) => (
                <Pressable
                  key={m.id}
                  onPress={() => {
                    signInDemo(m.id);
                    router.replace('/home');
                  }}
                  style={({ pressed }) => [styles.demoBtn, pressed && { opacity: 0.7 }]}
                  accessibilityRole="button"
                  accessibilityLabel={`${m.name}(으)로 바로 입장`}
                >
                  <View style={[styles.demoDot, { backgroundColor: m.color }]} />
                  <Txt variant="caption" color={colors.ink}>
                    {m.name}
                  </Txt>
                </Pressable>
              ))}
            <Pressable onPress={confirmReset} style={styles.reset} accessibilityRole="button">
              <Txt variant="caption" color={colors.gray}>
                초기화
              </Txt>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Paper>
  );
}

const DEMO_IDS = ['yewon', 'jisu', 'hwayeon', 'minji', 'seoyeon', 'doyun'];

const styles = StyleSheet.create({
  keep: { flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'flex-start' },
  links: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 15 },
  vbar: { width: 1, height: 18, backgroundColor: colors.ink },
  orRow: { flexDirection: 'row', alignItems: 'center' },
  orLine: { flex: 1, height: 1, backgroundColor: colors.ink, opacity: 0.6 },
  social: { flexDirection: 'row', justifyContent: 'center' },
  socialBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  demoRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 10 },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(251, 250, 250, 0.8)',
  },
  demoDot: { width: 12, height: 12, borderRadius: 6 },
  reset: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.grayMid,
  },
});
