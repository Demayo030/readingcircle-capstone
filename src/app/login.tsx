import { router } from 'expo-router';
import { Alert, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Paper } from '@/components/Paper';
import { Txt } from '@/components/Txt';
import { members } from '@/data/seed';
import { useReports } from '@/data/reportStore';
import { useStore } from '@/data/store';
import { colors, radius } from '@/theme/tokens';

/** 시연용 간단 로그인: 멤버를 골라서 들어간다 (정식 로그인 화면은 2차 범위) */
export default function Login() {
  const { login, resetDemo: resetPosts } = useStore();
  const { resetReports } = useReports();
  const resetDemo = () => {
    resetPosts();
    resetReports();
  };
  const insets = useSafeAreaInsets();

  const confirmReset = () => {
    const msg = '작성한 게시물·답글·투표·리포트를 지우고 예시 데이터로 되돌릴까요?';
    if (Platform.OS === 'web') {
      if (window.confirm(msg)) resetDemo();
      return;
    }
    Alert.alert('예시 데이터로 초기화', msg, [
      { text: '취소', style: 'cancel' },
      { text: '초기화', style: 'destructive', onPress: resetDemo },
    ]);
  };

  return (
    <Paper>
      <View style={[styles.wrap, { paddingTop: insets.top + 120, paddingBottom: insets.bottom + 32 }]}>
        <Txt variant="logo" style={styles.logo}>
          {'Reading\nCircle'}
        </Txt>
        <Txt variant="body" color={colors.ink} style={styles.lead}>
          누구로 들어갈까요?
        </Txt>
        <View style={styles.grid}>
          {members.map((m) => (
            <Pressable
              key={m.id}
              onPress={() => {
                login(m.id);
                router.replace('/home');
              }}
              style={({ pressed }) => [styles.member, pressed && { opacity: 0.7 }]}
              accessibilityRole="button"
              accessibilityLabel={`${m.name}(으)로 로그인`}
            >
              <View style={[styles.circle, { backgroundColor: m.color }]}>
                {m.isAdmin && (
                  <Txt variant="small" color={colors.white}>
                    관리자
                  </Txt>
                )}
              </View>
              <Txt variant="bodyBold" color={colors.ink}>
                {m.name}
              </Txt>
            </Pressable>
          ))}
        </View>
        <View style={{ flex: 1 }} />
        <Pressable onPress={confirmReset} style={styles.reset} accessibilityRole="button">
          <Txt variant="small" color={colors.gray}>
            예시 데이터로 초기화
          </Txt>
        </Pressable>
      </View>
    </Paper>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 16 },
  logo: { color: colors.black, fontSize: 40, lineHeight: 50 },
  lead: { marginTop: 56, marginBottom: 24 },
  grid: { flexDirection: 'row', justifyContent: 'space-between' },
  member: { alignItems: 'center', gap: 8 },
  circle: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  reset: {
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.grayMid,
  },
});
