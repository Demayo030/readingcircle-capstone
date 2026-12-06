import { router } from 'expo-router';
import { Fragment } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { circleArt, images } from '@/data/assets';
import { useCircles, useStore, today } from '@/data/store';
import { nameIn } from '@/data/clubStore';
import { circleOfBook } from '@/data/seed';
import type { PostType } from '@/data/types';
import { colors } from '@/theme/tokens';

interface Noti {
  key: string;
  postId: string;
  title: string;
  preview: string;
  date: string;
  /** 정렬·시간 표시용 (직접 만든 글은 id에 시각이 들어 있다) */
  ts: number;
}

const NEW_LABEL: Record<PostType, string> = {
  comment: '새 댓글이 등록되었어요.',
  question: '새 질문이 등록되었어요.',
  vote: '새 투표가 등록되었어요.',
  link: '새 링크가 등록되었어요.',
};

/** newId()로 만든 id('post-<시각36진수>-…')에서 시각을 꺼낸다. 예시 데이터는 0 */
const tsOf = (id: string) => {
  const part = id.split('-')[1];
  const n = part ? parseInt(part, 36) : NaN;
  return Number.isFinite(n) && n > 1e12 ? n : 0;
};

const dayKey = (date: string) => Number(date.replace(/\./g, ''));

function groupLabel(date: string) {
  const t = today();
  if (date === t) return '오늘';
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const p = (n: number) => String(n).padStart(2, '0');
  if (date === `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`) return '어제';
  return date;
}

function timeLabel(n: Noti) {
  if (!n.ts) return '';
  const diff = Date.now() - n.ts;
  if (diff < 60_000) return '지금';
  const d = new Date(n.ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** 알림창으로 접속 (98:14231) — 내 서클의 새 글과 내 글에 달린 답글을 모아 보여준다 */
export default function Notifications() {
  const { data } = useStore();
  const me = data.currentUserId;
  const list: Noti[] = [];
  // 서클 초대장 (아직 참여 전)
  const invites = useCircles().filter((c) => !!me && c.pendingIds?.includes(me));

  if (me) {
    const myCircleBooks = (bookId: string) => circleOfBook(bookId)?.memberIds.includes(me);
    for (const p of data.posts) {
      if (p.authorId === me || !myCircleBooks(p.bookId)) continue;
      list.push({ key: `p-${p.id}`, postId: p.id, title: NEW_LABEL[p.type], preview: p.title || p.body, date: p.createdAt, ts: tsOf(p.id) });
    }
    for (const r of data.replies) {
      const post = data.posts.find((p) => p.id === r.postId);
      if (!post || post.authorId !== me || r.authorId === me) continue;
      list.push({
        key: `r-${r.id}`,
        postId: post.id,
        title: post.type === 'question' ? '내 질문에 답글이 달렸어요.' : '내 게시물에 답글이 달렸어요.',
        preview: r.text,
        date: r.createdAt,
        ts: tsOf(r.id),
      });
    }
  }
  list.sort((a, b) => dayKey(b.date) - dayKey(a.date) || b.ts - a.ts);

  let lastGroup = '';
  return (
    <Paper>
      <TopBar title="도착한 알림" />
      <ScrollView contentContainerStyle={{ paddingTop: 12, paddingBottom: 40 }}>
        {invites.length > 0 && (
          <Txt variant="body" color={colors.gray} style={styles.group}>
            초대
          </Txt>
        )}
        {invites.map((c) => (
          <Pressable
            key={`inv-${c.id}`}
            onPress={() => router.push({ pathname: '/home', params: { invite: c.id } })}
            style={({ pressed }) => [styles.item, styles.latest, pressed && { opacity: 0.7 }]}
            accessibilityRole="button"
          >
            <Image source={circleArt(c)} style={styles.thumb} />
            <View style={{ flex: 1, gap: 4 }}>
              <Txt variant="body" color={colors.black}>
                서클 초대장이 도착했어요.
              </Txt>
              <Txt variant="body" color={colors.gray} numberOfLines={1}>
                {`${c.adminId ? nameIn(c.adminId, c.id) : ''}님이 ‘${c.name}' 서클에 초대했어요`}
              </Txt>
            </View>
          </Pressable>
        ))}
        {list.length === 0 && invites.length === 0 && (
          <Txt variant="body" color={colors.gray} style={{ textAlign: 'center', marginTop: 80 }}>
            아직 도착한 알림이 없어요.
          </Txt>
        )}
        {list.map((n, i) => {
          const g = groupLabel(n.date);
          const showGroup = g !== lastGroup;
          lastGroup = g;
          return (
            <Fragment key={n.key}>
              {showGroup && (
                <Txt variant="body" color={colors.gray} style={styles.group}>
                  {g}
                </Txt>
              )}
              <Pressable
                onPress={() => router.push(`/post/${n.postId}`)}
                style={({ pressed }) => [styles.item, i === 0 && invites.length === 0 && styles.latest, pressed && { opacity: 0.7 }]}
                accessibilityRole="button"
              >
                <Image source={images.circleCover} style={styles.thumb} />
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={styles.titleRow}>
                    <Txt variant="body" color={colors.black} numberOfLines={1} style={{ flex: 1 }}>
                      {n.title}
                    </Txt>
                    <Txt variant="small" color={colors.ink}>
                      {timeLabel(n)}
                    </Txt>
                  </View>
                  <Txt variant="body" color={colors.gray} numberOfLines={1}>
                    {n.preview}
                  </Txt>
                </View>
              </Pressable>
              {i < list.length - 1 && <View style={styles.line} />}
            </Fragment>
          );
        })}
      </ScrollView>
    </Paper>
  );
}

const styles = StyleSheet.create({
  group: { marginLeft: 16, marginTop: 10, marginBottom: 2 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 12 },
  // 가장 최근 알림 하이라이트 (Figma #BCC5E0 위 흰 70%)
  latest: { backgroundColor: '#E2E6F1' },
  thumb: { width: 56, height: 56, borderRadius: 28 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  line: { height: 1, backgroundColor: colors.grayMid, marginHorizontal: 16 },
});
