import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Avatar } from '@/components/AuthParts';
import { ProfilePopup } from '@/components/MyPageParts';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { coverImages } from '@/data/assets';
import { useAuth } from '@/data/authStore';
import { books, circles, hasRead, memberById } from '@/data/seed';
import { useMe } from '@/data/store';
import type { Book } from '@/data/types';
import { colors } from '@/theme/tokens';

/** 'YYYY.MM.DD' → 오늘까지 지난 날 수 (D+n) */
function daysSince(date: string) {
  const [y, m, d] = date.split('.').map(Number);
  if (!y || !m || !d) return null;
  const start = new Date(y, m - 1, d).getTime();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.max(0, Math.round((today - start) / 86400000));
}

/** 마이페이지 (2:6347) */
export default function MyPage() {
  const me = useMe();
  const { account, signOut } = useAuth();
  const [editing, setEditing] = useState(false);
  if (!me) return <Redirect href="/login" />;

  const m = memberById(me);
  const joined = account?.createdAt ?? '2026.08.01';
  const dday = daysSince(joined);

  // 내가 속한 서클에서 내 차례가 지났거나 지금 읽는 책 (차수 순)
  const read: Book[] = [];
  for (const c of circles) {
    if (!c.memberIds.includes(me)) continue;
    const mine = books
      .filter((b) => c.bookIds.includes(b.id) && hasRead(c, b, me))
      .sort((a, b) => a.holders.indexOf(me) - b.holders.indexOf(me));
    read.push(...mine);
  }

  return (
    <Paper>
      <TopBar title="마이페이지" />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.card}>
          <View style={styles.head}>
            <Avatar id={me} size={79} ring={false} />
            <View style={{ flex: 1, gap: 6 }}>
              <Txt variant="title" color={colors.ink}>
                {m.name}
              </Txt>
              <Txt variant="body" color={colors.ink}>
                <Txt variant="bodyBold" color={colors.ink}>
                  {'가입일 '}
                </Txt>
                {`${joined}${dday != null ? ` (D+${dday})` : ''}`}
              </Txt>
              {account && (
                <Txt variant="small" color={colors.gray}>
                  {`@${account.loginId}`}
                </Txt>
              )}
            </View>
          </View>
          <View style={styles.line} />
          <Row label="프로필 설정" onPress={() => setEditing(true)} />
          <View style={styles.line} />
          <Row label="알림 설정" onPress={() => router.push('/settings')} />
          <View style={styles.line} />
          <Row
            label="로그아웃"
            bold
            onPress={() => {
              signOut();
              router.dismissAll();
              router.replace('/login');
            }}
          />
        </View>

        <Txt variant="bodyBold" color={colors.black} style={styles.section}>
          지금까지 읽은 도서
        </Txt>
        <View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelf}>
            {read.length === 0 ? (
              <Txt variant="small" color={colors.gray}>
                아직 읽은 책이 없어요.
              </Txt>
            ) : (
              read.map((b) => (
                <Pressable key={b.id} onPress={() => router.push(`/book/${b.id}`)} accessibilityRole="button" accessibilityLabel={`${b.title} 게시판`}>
                  <Image source={coverImages[b.cover]} style={styles.cover} />
                </Pressable>
              ))
            )}
          </ScrollView>
          {/* 오른쪽 끝 흐려지는 그림자 (Figma 그라데이션) */}
          <Svg width={47} height={149} style={styles.fade} pointerEvents="none">
            <Defs>
              <LinearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor="#D9D9D9" stopOpacity={0} />
                <Stop offset="1" stopColor="#E2E2E2" stopOpacity={1} />
              </LinearGradient>
            </Defs>
            <Rect width={47} height={149} fill="url(#fade)" />
          </Svg>
        </View>
      </ScrollView>
      {editing && <ProfilePopup me={me} visible onClose={() => setEditing(false)} />}
    </Paper>
  );
}

function Row({ label, onPress, bold }: { label: string; onPress: () => void; bold?: boolean }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]} accessibilityRole="button">
      <Txt variant={bold ? 'bodyBold' : 'body'} color={colors.ink}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 22,
    marginHorizontal: 15,
    paddingHorizontal: 18,
    paddingTop: 21,
    paddingBottom: 6,
    borderRadius: 9,
    backgroundColor: colors.white2,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    elevation: 3,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingBottom: 25 },
  line: { height: 1, backgroundColor: colors.grayMid },
  row: { height: 50, justifyContent: 'center' },
  section: { marginTop: 22, marginLeft: 23, marginBottom: 20 },
  shelf: { paddingHorizontal: 28, gap: 12 },
  cover: {
    width: 106,
    height: 149,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 7,
    shadowOffset: { width: 2.4, height: 0 },
  },
  fade: { position: 'absolute', right: 0, top: 0 },
});
