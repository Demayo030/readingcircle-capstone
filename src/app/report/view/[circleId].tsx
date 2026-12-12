import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArchiveCard } from '@/components/ArchiveParts';
import { Carousel } from '@/components/Carousel';
import { DismissLayer } from '@/components/Dialog';
import { useFrame, useScale } from '@/components/Frame';
import { Stars } from '@/components/ReportParts';
import { ReportTicket } from '@/components/ReportTicket';
import { FOLDER_TOP, MemberDots, REPORT_COLORS, ReportFolder, ReportSheet, SheetCard } from '@/components/ReportView';
import { EMOTIONS, FaceSticker } from '@/components/Sticker';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { reportReady, useReports, type CircleReportState } from '@/data/reportStore';
import {
  averageRating,
  bestBookId,
  bookReviews,
  emotionSummary,
  mostRepliedPost,
  readerTickets,
  worstBookId,
} from '@/data/reportSummary';
import { Avatar } from '@/components/AuthParts';
import { bookCover } from '@/data/assets';
import { bookById, memberById } from '@/data/seed';
import { useCircle, useMe, useStore } from '@/data/store';
import type { Book } from '@/data/types';
import { colors, fonts, shadow } from '@/theme/tokens';

type Open = { kind: 'best' } | { kind: 'worst' } | { kind: 'book'; index: number } | { kind: 'reader' } | null;

/**
 * 독서 리포트 (리포트확인3~8)
 * 파일철에서 베스트북 · 워스트북 · 북리포트(도서별, 옆으로 넘김) · 베스트리더를 연다.
 * 아래에는 이 서클에서 읽은 책 표지가 놓이고, 누르면 그 책의 도서별 게시판(읽기 전용)으로 간다. (따로 아카이브룸은 없다)
 */
export default function ReportViewScreen() {
  const { circleId } = useLocalSearchParams<{ circleId: string }>();
  const circle = useCircle(circleId);
  const { reports } = useReports();
  const { data } = useStore();
  const s = useScale();
  const { width, height } = useFrame();
  const insets = useSafeAreaInsets();
  // 가운데 뜨는 리포트 카드의 최대 높이 (위아래 여백을 빼고 넘치면 카드 안에서 스크롤)
  const sheetMax = Math.min(height - insets.top - insets.bottom - 48, 640 * s);
  const [open, setOpen] = useState<Open>(null);
  const me = useMe();
  // 북아카이브: 도서별 게시판과 같은 첫 화면(표지 · 위 필터 · 아래 페이지 바)
  const openArchive = (b: Book) => {
    setOpen(null);
    router.push({ pathname: '/book/[bookId]', params: { bookId: b.id } });
  };

  const state = circle ? reports[circle.id] : undefined;
  const books = useMemo(() => (circle?.bookIds ?? []).map((id) => bookById(id)!).filter(Boolean), [circle]);

  if (!circle || !state || !reportReady(state, circle.memberIds)) {
    return (
      <View style={styles.screen}>
        <TopBar tone="main" title="독서 리포트" />
        <Txt style={{ padding: 16 }} color={colors.white2}>
          아직 리포트가 도착하지 않았어요.
        </Txt>
      </View>
    );
  }

  const best = bookById(bestBookId(state))!;
  const worst = bookById(worstBookId(state))!;
  const [start] = (circle.period ?? circle.date).split('~');
  const period = `${start}~${state.endedAt}`;

  return (
    <View style={styles.screen}>
      <TopBar tone="main" />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.head}>
          <Txt style={styles.title} color={colors.white2}>
            {circle.name} 독서 리포트
          </Txt>
          <Txt style={styles.period} color={colors.white2}>
            {period}
          </Txt>
          <View style={{ marginTop: 16 * s }}>
            <MemberDots circle={circle} size={23} />
          </View>
        </View>
        {/* 안내 문구는 파일철 위에 (아래 북아카이브 설명과 겹쳐 보이지 않게) */}
        <Txt variant="caption" color={colors.white2} style={[styles.hint, { marginTop: 18 * s }]}>
          파일철의 표지 · 북리포트 · 티켓을 눌러 리포트를 확인해 보세요.
        </Txt>
        {/* Figma: 멤버 색 아래(≈258) ~ 파일철 그림 시작(312), 안내 문구만큼 줄인다 */}
        <View style={{ marginTop: Math.max(8, FOLDER_TOP - 258 - 36) * s }}>
          <ReportFolder
            best={best}
            worst={worst}
            books={books}
            s={s}
            onBest={() => setOpen({ kind: 'best' })}
            onWorst={() => setOpen({ kind: 'worst' })}
            onBookReport={() => setOpen({ kind: 'book', index: 0 })}
            onBestReader={() => setOpen({ kind: 'reader' })}
          />
        </View>

        {/* 북아카이브 — 이 서클에서 읽은 도서: 표지를 누르면 도서별 게시판과 같은 첫 화면(표지·필터·페이지 바) */}
        <View
          style={[
            styles.shelf,
            { marginTop: 44 * s, paddingHorizontal: 16 * s, paddingTop: 28 * s, paddingBottom: 40 + insets.bottom },
          ]}
        >
          <Txt variant="bodyBold" color={colors.black}>
            북아카이브
          </Txt>
          <Txt variant="caption" color={colors.gray} style={{ marginTop: 4 }}>
            표지를 누르면 그 도서에 함께 남긴 게시물을 다시 볼 수 있어요.
          </Txt>
          <View style={[styles.shelfRow, { gap: 14 * s, marginTop: 16 * s }]}>
            {books.map((b) => (
              <Pressable
                key={b.id}
                onPress={() => openArchive(b)}
                style={({ pressed }) => [{ width: 86 * s }, pressed && { opacity: 0.7 }]}
                accessibilityRole="button"
                accessibilityLabel={`${b.title} 북아카이브 보기`}
              >
                <Image source={bookCover(b)} style={[styles.shelfCover, { width: 86 * s, height: 123 * s }]} />
                <Txt variant="caption" color={colors.black} numberOfLines={1} style={{ marginTop: 6, textAlign: 'center' }}>
                  {b.title}
                </Txt>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>

      {open && (
        <View style={styles.overlay}>
          <DismissLayer onPress={() => setOpen(null)} />
          {open.kind !== 'book' ? (
            // 베스트북·워스트북·베스트리더: 화면 가운데, 길면 카드 안에서 스크롤
            <View
              style={[styles.center, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}
              pointerEvents="box-none"
            >
              {open.kind === 'reader' ? (
                <ReaderSheet state={state} s={s} onClose={() => setOpen(null)} />
              ) : (
                <AwardSheet
                  kind={open.kind}
                  book={open.kind === 'best' ? best : worst}
                  state={state}
                  circleId={circle.id}
                  s={s}
                  onClose={() => setOpen(null)}
                />
              )}
            </View>
          ) : (
            <ScrollView contentContainerStyle={{ paddingTop: 90 * s, paddingBottom: 40 + insets.bottom }}>
              <Carousel
                items={books}
                index={open.index}
                onIndex={(i) => setOpen({ kind: 'book', index: i })}
                width={width}
                // 양옆에 이웃 책 리포트가 보이도록 폭을 줄인다 (넘길 수 있다는 힌트)
                itemWidth={386 * s}
                gap={8 * s}
                padTop={0}
                renderItem={(b) => (
                  <BookReportSheet book={b} state={state} circleId={circle.id} s={s} onClose={() => setOpen(null)} />
                )}
              />
            </ScrollView>
          )}
        </View>
      )}
    </View>
  );

  // ── 시트들 ──
  /** 평균 별점만 (베스트북·워스트북, 북리포트 맨 위) */
  function AverageCard({ book, color }: { book: Book; color: string }) {
    return (
      <SheetCard style={{ alignItems: 'center' }}>
        <Txt variant="caption" color={colors.gray}>
          평균 별점{' '}
          <Txt variant="captionBold" color={color}>
            {averageRating(state!, book.id)}
          </Txt>
        </Txt>
        <Stars value={averageRating(state!, book.id)} size={38 * s} gap={6 * s} color={color} />
      </SheetCard>
    );
  }

  /** 멤버별 별점·한 줄 평 (북리포트) — 내 평이 맨 위 */
  function ReviewsCard({ book }: { book: Book }) {
    const list = bookReviews(state!, book.id).sort((a, b) => (a.memberId === me ? -1 : b.memberId === me ? 1 : 0));
    if (!list.length) return null;
    return (
      <SheetCard>
        <Txt variant="smallBold">멤버들의 별점과 리뷰</Txt>
        {list.map((r, i) => (
          <View key={r.memberId} style={[styles.reviewRow, i > 0 && styles.reviewDivider]}>
            <Avatar id={r.memberId} size={30} ring={false} />
            <View style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Txt variant="captionBold" color={colors.ink}>
                  {memberById(r.memberId).name}
                  {r.memberId === me ? ' (나)' : ''}
                </Txt>
                <Stars value={r.rating} size={13} gap={1} color={colors.main} />
              </View>
              {!!r.text && (
                <Txt variant="small" color={colors.ink}>
                  {r.text}
                </Txt>
              )}
            </View>
          </View>
        ))}
      </SheetCard>
    );
  }

  function AwardSheet({
    kind,
    book,
    onClose,
  }: {
    kind: 'best' | 'worst';
    book: Book;
    state: CircleReportState;
    circleId: string;
    s: number;
    onClose: () => void;
  }) {
    const color = kind === 'best' ? REPORT_COLORS.best : REPORT_COLORS.worst;
    return (
      <ReportSheet
        color={color}
        label={kind === 'best' ? '베스트북' : '워스트북'}
        book={book}
        onClose={onClose}
        onArchive={() => openArchive(book)}
        s={s}
        maxHeight={sheetMax}
      >
        <AverageCard book={book} color={color} />
      </ReportSheet>
    );
  }

  function BookReportSheet({
    book,
    onClose,
  }: {
    book: Book;
    state: CircleReportState;
    circleId: string;
    s: number;
    onClose: () => void;
  }) {
    const emo = emotionSummary(data.posts, book.id);
    const top = mostRepliedPost(data.posts, data.replies, book.id);
    return (
      <ReportSheet
        color={REPORT_COLORS.book}
        book={book}
        onClose={onClose}
        onArchive={() => openArchive(book)}
        s={s}
        width={386 * s}
      >
        <AverageCard book={book} color={colors.main} />
        <ReviewsCard book={book} />
        <SheetCard style={{ alignItems: 'center' }}>
          <Txt variant="smallBold" style={{ textAlign: 'center' }}>
            {emo.sentence}
          </Txt>
          <View style={styles.emoRow}>
            {/* 게시판 필터와 같은 감정 순서 */}
            {EMOTIONS.map((e) => (
              <View key={e.key} style={{ alignItems: 'center', gap: 4 }}>
                <FaceSticker color={colors.main} emotion={e.key} size={38 * s} />
                <Txt variant="caption">{emo.counts[e.key]}</Txt>
              </View>
            ))}
          </View>
        </SheetCard>
        {top && (
          <SheetCard>
            <Txt variant="smallBold" style={{ textAlign: 'center' }}>
              가장 많은 답글을 받았어요.
            </Txt>
            <ArchiveCard
              post={top.post}
              replyCount={top.replies}
              s={s * 0.86}
              onPress={() => router.push(`/post/${top.post.id}`)}
            />
          </SheetCard>
        )}
      </ReportSheet>
    );
  }

  /** 베스트리더: 가장 많이 받은 멤버를 위에 크게, 다른 멤버가 받은 티켓도 모두 */
  function ReaderSheet({ onClose }: { state: CircleReportState; s: number; onClose: () => void }) {
    const groups = readerTickets(state!);
    const winner = groups[0];
    const m = memberById(winner.memberId);
    const ticketsOf = (g: (typeof groups)[number]) =>
      g.tickets.map((t) => {
        const post = data.posts.find((p) => p.id === t.postId);
        const book = post && bookById(post.bookId);
        if (!post || !book) return null;
        return (
          <View key={`${g.memberId}-${t.from}`} style={{ transform: [{ scale: 0.92 }] }}>
            <ReportTicket
              to={t.memberId}
              from={t.from}
              book={book}
              post={post}
              rating={t.rating}
              comment={t.comment}
              s={s}
              notchColor={REPORT_COLORS.cream}
              onPressPost={() => {
                setOpen(null);
                router.push(`/post/${post.id}`);
              }}
            />
          </View>
        );
      });
    return (
      <ReportSheet color={m.color} label="베스트리더" onClose={onClose} s={s} maxHeight={sheetMax}>
        <SheetCard style={{ alignItems: 'center' }}>
          <Avatar id={m.id} size={64} ring={false} />
          <Txt style={{ fontFamily: fonts.bold, fontSize: 22 }}>{m.name}</Txt>
          <Txt variant="caption" color={colors.gray}>
            멤버 {winner.tickets.length}명이 평점 티켓을 보냈어요.
          </Txt>
        </SheetCard>
        {ticketsOf(winner)}
        {groups.slice(1).map((g) => (
          <View key={g.memberId} style={{ gap: 12 }}>
            <View style={styles.otherHead}>
              <Avatar id={g.memberId} size={28} ring={false} />
              <Txt variant="smallBold" color={colors.ink}>
                {`${memberById(g.memberId).name}님이 받은 티켓 ${g.tickets.length}장`}
              </Txt>
            </View>
            {ticketsOf(g)}
          </View>
        ))}
      </ReportSheet>
    );
  }
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.main },
  // Figma 1:15318: 제목 Medium 32 (top 142), 기간 16 (top 195), 멤버 색 23 (top 234.5)
  head: { alignItems: 'center', marginTop: 39 },
  title: { fontFamily: fonts.medium, fontSize: 32, lineHeight: 40 },
  period: { fontFamily: fonts.medium, fontSize: 16, marginTop: 13 },
  hint: { textAlign: 'center', marginTop: 36, opacity: 0.7 },
  // 북아카이브: 흰 바탕이 화면 아래 끝까지
  shelf: { flexGrow: 1, backgroundColor: '#fff' },
  center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  shelfRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  shelfCover: { borderRadius: 2, ...shadow.cover },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(20,24,60,0.72)' },
  emoRow: { flexDirection: 'row', gap: 14, marginTop: 6 },
  reviewRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingTop: 10 },
  reviewDivider: { borderTopWidth: 1, borderTopColor: colors.grayLight },
  otherHead: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 6, marginTop: 4 },
});
