import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ArchiveCard,
  EmotionFilter,
  MemberFilter,
  SortToggle,
  TypeTabs,
  type ArchiveTab,
  type SortKey,
} from '@/components/ArchiveParts';
import { useScale } from '@/components/Frame';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { penOfBook } from '@/data/clubStore';
import { useReports } from '@/data/reportStore';
import { bookById, memberById } from '@/data/seed';
import { useCircleOfBook, useMe, useStore } from '@/data/store';
import type { Emotion, MemberId } from '@/data/types';
import { colors } from '@/theme/tokens';

const EMPTY_COUNTS: Record<Emotion, number> = { fun: 0, surprised: 0, sad: 0, angry: 0, frustrated: 0 };

/** '2026.09.01' → 비교용 숫자 */
const dateKey = (d: string) => Number(d.replace(/\D/g, '')) || 0;

/**
 * 아카이빙: 도서별 댓글 모아보기 (게시판 플로우 3)
 * - 1:7987 유형별(전체/댓글/질문/투표/링크) + 멤버별
 * - 1:8125 댓글이면 감정별(재밌어요~답답해요)로 한 번 더 모아보기
 * - 카드를 누르면 댓글 보기(1:8402 = post/[postId])
 */
export default function ArchiveScreen() {
  // member: 처음부터 이 멤버의 글만 보기 (마이페이지 '나의 북아카이브'에서는 나)
  const { bookId, member: memberParam } = useLocalSearchParams<{ bookId: string; member?: string }>();
  const book = bookById(bookId);
  const circle = useCircleOfBook(bookId);
  const archived = !!useReports().reports[circle?.id ?? ''];
  const me = useMe();
  const { data } = useStore();
  const s = useScale();
  const insets = useSafeAreaInsets();

  const [tab, setTab] = useState<ArchiveTab>('all');
  // 여러 명을 함께 고를 수 있다 (아무도 안 고르면 전체)
  const [picked, setPicked] = useState<MemberId[]>(memberParam ? [memberParam as MemberId] : []);
  const [emotions, setEmotions] = useState<Emotion[]>([]);
  const [sort, setSort] = useState<SortKey>('page');

  // 나(맨 앞) + 다른 멤버. 색은 이 서클에서의 펜 색
  const others = useMemo(
    () =>
      [...(me ? [me] : []), ...(circle?.memberIds ?? []).filter((id) => id !== me)].map((id) => ({
        ...memberById(id),
        name: id === me ? '나' : memberById(id).name,
        color: penOfBook(id, bookId),
      })),
    [circle, me, bookId],
  );

  const replyCount = useMemo(() => {
    const c: Record<string, number> = {};
    for (const r of data.replies) c[r.postId] = (c[r.postId] ?? 0) + 1;
    return c;
  }, [data.replies]);

  // 책 → 멤버 → 유형 순서로 거른다. 감정 개수는 감정을 고르기 전 목록 기준.
  const byType = useMemo(
    () =>
      data.posts.filter(
        (p) => p.bookId === bookId && (picked.length === 0 || picked.includes(p.authorId)) && (tab === 'all' || p.type === tab),
      ),
    [data.posts, bookId, picked, tab],
  );

  const emotionCounts = useMemo(() => {
    const c = { ...EMPTY_COUNTS };
    for (const p of byType) if (p.type === 'comment' && p.emotion) c[p.emotion] += 1;
    return c;
  }, [byType]);

  const list = useMemo(() => {
    const filtered =
      tab === 'comment' && emotions.length ? byType.filter((p) => !!p.emotion && emotions.includes(p.emotion)) : byType;
    return [...filtered].sort((a, b) =>
      sort === 'page'
        ? a.page - b.page || dateKey(a.createdAt) - dateKey(b.createdAt)
        : dateKey(b.createdAt) - dateKey(a.createdAt) || b.page - a.page,
    );
  }, [byType, tab, emotions, sort]);

  if (!book) {
    return (
      <Paper>
        <TopBar title="모아보기" />
        <Txt style={{ padding: 16 }}>도서를 찾을 수 없어요.</Txt>
      </Paper>
    );
  }

  const changeTab = (t: ArchiveTab) => {
    setTab(t);
    setEmotions([]);
  };

  return (
    <View style={styles.screen}>
      {/* 교환독서가 완전히 끝난(리포트가 나온) 도서는 '도서이름의 북아카이브' */}
      <TopBar tone="main" title={archived ? `${book.title}의 북아카이브` : book.title} />
      <ScrollView
        style={styles.body}
        contentContainerStyle={[styles.content, { paddingTop: 28 * s, paddingBottom: 32 + insets.bottom }]}
      >
        <TypeTabs value={tab} onChange={changeTab} s={s} />

        <View style={{ marginTop: 26 * s }}>
          <Txt variant="caption" color={colors.gray} style={{ marginBottom: 10 * s }}>
            작성자별 보기
          </Txt>
          <MemberFilter
            members={others}
            selected={picked}
            onToggle={(id) => setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))}
            s={s}
          />
        </View>

        {tab === 'comment' && (
          <View style={{ marginTop: 22 * s }}>
            <EmotionFilter
              counts={emotionCounts}
              selected={emotions}
              onToggle={(e) => setEmotions((cur) => (cur.includes(e) ? cur.filter((x) => x !== e) : [...cur, e]))}
              color={colors.main}
              s={s}
            />
          </View>
        )}

        <View style={{ marginTop: (tab === 'comment' ? 24 : 28) * s, marginBottom: 26 * s }}>
          <SortToggle value={sort} onChange={setSort} />
        </View>

        {list.length > 0 ? (
          <View style={{ gap: 10 * s }}>
            {list.map((p) => (
              <ArchiveCard
                key={p.id}
                post={p}
                replyCount={replyCount[p.id] ?? 0}
                onPress={() => router.push(`/post/${p.id}`)}
                s={s}
              />
            ))}
          </View>
        ) : (
          <Txt variant="small" color={colors.gray} style={styles.empty}>
            {'조건에 맞는 게시물이 아직 없어요.'}
          </Txt>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.main },
  body: { flex: 1, backgroundColor: colors.white2 },
  content: { paddingHorizontal: 16 },
  empty: { textAlign: 'center', marginTop: 40 },
});
