import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArchiveCard, TypeTabs, type ArchiveTab } from '@/components/ArchiveParts';
import { useFrame, useScale } from '@/components/Frame';
import { Paper } from '@/components/Paper';
import { Carousel, CoverCard, MemberCard, Stars, StepHeading, WideButton } from '@/components/ReportParts';
import { ReportTicket } from '@/components/ReportTicket';
import { TopBar, TopBarAction } from '@/components/TopBar';
import { Txt, TxtInput } from '@/components/Txt';
import { circleArt, bookCover } from '@/data/assets';
import { takePendingPick } from '@/data/reportPick';
import { type BookReview, useReports } from '@/data/reportStore';
import { sampleReports } from '@/data/reportSamples';
import { bookById, memberById } from '@/data/seed';
import { useCircle, useMe, useStore } from '@/data/store';
import type { Book, Circle } from '@/data/types';
import { colors, fonts, shadow } from '@/theme/tokens';

type Step = 'intro' | 'best' | 'worst' | 'reviews' | 'review' | 'reader' | 'post' | 'ticket' | 'done';

const ORDER: Step[] = ['intro', 'best', 'worst', 'reviews', 'reader', 'post', 'ticket', 'done'];

/**
 * 리포트 작성 (리포트 플로우 1:7034, 리포트작성1~21)
 * 시작 안내 → 베스트북 → 워스트북 → 도서별 총평(별점+글) → 베스트리더(멤버 → 댓글 → 평점 티켓) → 완료
 */
export default function ReportScreen() {
  const { circleId } = useLocalSearchParams<{ circleId: string }>();
  const circle = useCircle(circleId);
  const me = useMe();
  const { data } = useStore();
  const { submitReport } = useReports();
  const s = useScale();
  const { width } = useFrame();
  const insets = useSafeAreaInsets();

  const books = useMemo(() => (circle?.bookIds ?? []).map((id) => bookById(id)!).filter(Boolean), [circle]);
  const others = useMemo(() => (circle?.memberIds ?? []).filter((id) => id !== me).map(memberById), [circle, me]);

  const [step, setStep] = useState<Step>('intro');
  // 가운데에 보이는 항목이 곧 선택(체크). 넘기기만 해도 고를 수 있다.
  const [bestIdx, setBestIdx] = useState(0);
  const [worstIdx, setWorstIdx] = useState(0);
  /** 댓글을 눌렀을 때 아래에 뜨는 '댓글 보러가기' 팝업의 대상 (6:9453) */
  const [focusPost, setFocusPost] = useState<string | null>(null);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [reviews, setReviews] = useState<Record<string, BookReview>>({});
  const [editing, setEditing] = useState<BookReview>({ rating: 0, text: '' });
  const [readerIdx, setReaderIdx] = useState(0);
  const firstBookWithPosts = (memberId?: string) => {
    const i = books.findIndex((bk) => data.posts.some((p) => p.authorId === memberId && p.bookId === bk.id));
    return i < 0 ? 0 : i;
  };
  const [postBookIdx, setPostBookIdx] = useState(() => firstBookWithPosts(others[0]?.id));
  const [postTab, setPostTab] = useState<ArchiveTab>('all');
  const [picked, setPicked] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  // 댓글 보기 화면에서 오른쪽 위 체크로 고르고 돌아온 경우
  useFocusEffect(
    useCallback(() => {
      const id = takePendingPick();
      if (id) {
        setPicked(id);
        setFocusPost(null);
      }
    }, []),
  );

  if (!circle || !me) {
    return (
      <Paper>
        <TopBar title="리포트 작성" />
        <Txt style={{ padding: 16 }}>서클을 찾을 수 없어요.</Txt>
      </Paper>
    );
  }

  const bestBook = books[bestIdx];
  const worstBook = books[worstIdx];
  const reviewBook = books[reviewIdx];
  const doneCount = books.filter((b) => reviews[b.id]).length;
  const reader = others[readerIdx];
  const postBook = books[postBookIdx];

  const replyCount = (postId: string) => data.replies.filter((r) => r.postId === postId).length;
  const readerPosts = data.posts.filter(
    (p) => p.authorId === reader?.id && p.bookId === postBook?.id && (postTab === 'all' || p.type === postTab),
  );
  const pickedPost = data.posts.find((p) => p.id === picked);

  const go = (next: Step) => setStep(next);
  const back = () => {
    if (step === 'review') return go('reviews');
    const i = ORDER.indexOf(step);
    if (i <= 0) return router.back();
    go(ORDER[i - 1]);
  };

  const chooseReader = (i: number) => {
    if (i === readerIdx) return;
    setPicked(null);
    setReaderIdx(i);
    // 그 멤버가 글을 남긴 첫 책을 먼저 보여준다
    setPostBookIdx(firstBookWithPosts(others[i]?.id));
  };

  const submit = () => {
    if (!pickedPost || !reader || !bestBook || !worstBook) return;
    // 시연용: 방장이 제출하면 다른 멤버는 예시 리포트로 채워져 바로 독서 리포트가 도착한다
    submitReport(
      circle.id,
      me,
      {
        bestBookId: bestBook.id,
        worstBookId: worstBook.id,
        reviews,
        bestReader: { memberId: reader.id, postId: pickedPost.id, rating, comment: comment.trim() },
      },
      sampleReports(circle.id, { bookIds: circle.bookIds, posts: data.posts, memberIds: circle.memberIds }),
    );
    go('done');
  };

  const bar = (right: ReactNode, title = '리포트 작성', onBack: (() => void) | null = back) => (
    <TopBar title={title} right={right} onBack={onBack} />
  );
  const next = (label: string, enabled: boolean, onPress: () => void) => (
    <TopBarAction label={label} enabled={enabled} onPress={onPress} />
  );

  // ── 시작 안내 (1:7323) ──
  if (step === 'intro') {
    return (
      <Paper>
        {bar(next('다음', true, () => go('best')))}
        <Centered>
          <MiniCover circle={circle} s={s} />
          <Txt
            style={styles.centerText}
          >{`축하해요!\n'${circle.name}' 그룹의 교환독서가 종료되었어요.\n간단한 소감을 남기러 가볼까요?`}</Txt>
        </Centered>
      </Paper>
    );
  }

  // ── 완료 (1:14753) ──
  if (step === 'done') {
    return (
      <Paper>
        {bar(
          next('완료', true, () => router.replace('/home')),
          '리포트 작성',
          null,
        )}
        <Centered>
          <MiniCover circle={circle} s={s} />
          <Txt style={styles.centerText}>
            {'리포트 작성이 완료되었어요.\n모든 멤버가 작성을 완료하면\n독서 리포트를 전송해 드릴게요!'}
          </Txt>
        </Centered>
      </Paper>
    );
  }

  // ── 베스트북 / 워스트북 (1:7334, 1:7825) ──
  if (step === 'best' || step === 'worst') {
    const best = step === 'best';
    return (
      <Paper>
        {bar(next('다음', true, () => go(best ? 'worst' : 'reviews')))}
        <ScrollView contentContainerStyle={{ paddingBottom: 24 + insets.bottom }}>
          <StepHeading
            icon={best ? 'thumb-up' : 'thumb-down'}
            label={best ? '베스트북 어워드' : '워스트북 어워드'}
            title={`'${circle.name}' 교환독서에서\n${best ? '가장 좋았던' : '가장 실망한'} 도서를 선택해주세요.`}
          />
          <View style={{ marginTop: 50 * s }}>
            <Carousel
              key={step}
              items={books}
              index={best ? bestIdx : worstIdx}
              onIndex={best ? setBestIdx : setWorstIdx}
              width={width}
              itemWidth={264 * s}
              gap={60 * s}
              itemLabel={(b) => b.title}
              renderItem={(b, active) => <CoverCard book={b} checked={active} s={s} />}
            />
          </View>
        </ScrollView>
      </Paper>
    );
  }

  // ── 도서별 총평 목록 (1:7847 ~ 1:14623) ──
  if (step === 'reviews') {
    const has = !!reviews[reviewBook.id];
    return (
      <Paper>
        {bar(next('다음', doneCount === books.length, () => go('reader')))}
        <ScrollView contentContainerStyle={{ paddingBottom: 24 + insets.bottom }}>
          <StepHeading
            icon="star"
            label="도서별 총평"
            title={`'${circle.name}' 교환독서에서 읽은\n각 도서들의 총평을 남겨주세요. (${doneCount}/${books.length})`}
          />
          <View style={{ marginTop: 50 * s }}>
            <Carousel
              key="reviewIdx"
              items={books}
              index={reviewIdx}
              onIndex={setReviewIdx}
              width={width}
              itemWidth={264 * s}
              gap={60 * s}
              renderItem={(b) => <CoverCard book={b} checked={false} s={s} />}
            />
          </View>
          <WideButton
            label={has ? '총평 수정' : '총평 등록'}
            variant={has ? 'outline' : 'fill'}
            onPress={() => {
              setEditing(reviews[reviewBook.id] ?? { rating: 0, text: '' });
              go('review');
            }}
            style={{ width: 264 * s, alignSelf: 'center', marginTop: 14 * s }}
          />
        </ScrollView>
      </Paper>
    );
  }

  // ── 총평 작성 (1:13992 ~ 1:14387) ──
  if (step === 'review') {
    const valid = editing.rating > 0 && editing.text.trim().length > 0;
    return (
      <Paper>
        <TopBar
          onBack={back}
          right={next('저장', valid, () => {
            setReviews((r) => ({ ...r, [reviewBook.id]: { rating: editing.rating, text: editing.text.trim() } }));
            go('reviews');
          })}
        />
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.reviewWrap} keyboardShouldPersistTaps="handled">
            <Txt style={styles.reviewTitle}>{`'${reviewBook.title}'\n총평을 남겨주세요.`}</Txt>
            <View style={styles.ratingBox}>
              <Txt style={styles.required}>*</Txt>
              <Txt variant="small" color={colors.gray}>
                {editing.rating ? `${editing.rating}/5` : '-/5'}
              </Txt>
              <Stars
                value={editing.rating}
                onChange={(v) => setEditing((e) => ({ ...e, rating: v }))}
                size={44 * s}
                gap={9 * s}
              />
            </View>
            <View>
              <TxtInput
                value={editing.text}
                onChangeText={(t) => setEditing((e) => ({ ...e, text: t.slice(0, 100) }))}
                multiline
                accessibilityLabel="총평"
                style={[styles.reviewInput, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
              />
              {/* 안내 문구의 *만 빨간색으로 (placeholder는 한 가지 색만 돼서 직접 그린다) */}
              {!editing.text && (
                <Txt pointerEvents="none" style={[styles.reviewInput, styles.hintOver]} color={colors.gray}>
                  총평을 작성해주세요.<Text style={{ color: colors.required }}> *</Text>
                </Txt>
              )}
            </View>
            <Txt variant="small" color={colors.gray} style={{ alignSelf: 'flex-end' }}>
              {editing.text.length}/100
            </Txt>
          </ScrollView>
        </KeyboardAvoidingView>
      </Paper>
    );
  }

  // ── 베스트리더: 멤버 고르기 (1:7356 ~ 1:7414) ──
  if (step === 'reader') {
    return (
      <Paper>
        {bar(next('다음', !!reader, () => go('post')))}
        <ScrollView contentContainerStyle={{ paddingBottom: 24 + insets.bottom }}>
          <StepHeading
            icon="award"
            label="베스트리더 어워드"
            title={`'${circle.name}' 교환독서에서\n가장 활약한 멤버를 선택해주세요.`}
          />
          <View style={{ marginTop: 50 * s }}>
            <Carousel
              key="readerIdx"
              items={others}
              index={readerIdx}
              onIndex={chooseReader}
              width={width}
              itemWidth={264 * s}
              gap={30 * s}
              itemLabel={(m) => m.name}
              renderItem={(m, active) => <MemberCard member={m} checked={active} s={s} />}
            />
          </View>
        </ScrollView>
      </Paper>
    );
  }

  // ── 베스트리더: 댓글 고르기 (1:7414 ~ 6:9738) ──
  if (step === 'post') {
    return (
      <Paper>
        {bar(next('다음', !!picked, () => go('ticket')))}
        <ScrollView contentContainerStyle={{ paddingBottom: 110 + insets.bottom }}>
          <StepHeading icon="award" label="베스트리더 어워드" title={'해당 멤버가 남긴 가장 인상 깊은\n댓글을 선택해주세요.'} />
          <View style={[styles.bookRow, { marginTop: 34 * s, gap: 10 * s }]}>
            {books.map((b, i) => (
              <BookThumb key={b.id} book={b} active={i === postBookIdx} s={s} onPress={() => setPostBookIdx(i)} />
            ))}
          </View>
          <View style={{ marginTop: 22 * s }}>
            <TypeTabs value={postTab} onChange={setPostTab} s={s} />
          </View>
          <View style={{ paddingHorizontal: 16, marginTop: 22 * s, gap: 10 * s }}>
            {readerPosts.length === 0 ? (
              <Txt variant="small" color={colors.gray} style={{ textAlign: 'center', marginTop: 30 }}>
                {`${reader?.name ?? ''}님이 이 책에 남긴 댓글이 없어요.`}
              </Txt>
            ) : (
              readerPosts.map((p) => (
                <ArchiveCard
                  key={p.id}
                  post={p}
                  replyCount={replyCount(p.id)}
                  s={s}
                  selected={p.id === picked}
                  checked={p.id === picked}
                  onPress={() => {
                    // 누르는 즉시 선택(색 채움·'다음' 활성) + '댓글 보러가기' 표시
                    setPicked(p.id);
                    setFocusPost(p.id);
                  }}
                />
              ))
            )}
          </View>
        </ScrollView>
        {/* 댓글을 누르면 '댓글 보러가기'. 댓글 화면 오른쪽 위 체크를 누르면 선택된 채로 돌아온다 (리포트작성14~16) */}
        {focusPost && (
          <View style={[styles.pickBar, { paddingBottom: 12 + Math.max(insets.bottom, 8) }]}>
            <WideButton
              label="댓글 보러가기"
              style={{ flex: 1 }}
              onPress={() => router.push({ pathname: '/post/[postId]', params: { postId: focusPost, pickFor: circle.id } })}
            />
          </View>
        )}
      </Paper>
    );
  }

  // ── 베스트리더 평점 티켓 (1:7743 ~ 1:7783) ──
  const ticketBook = pickedPost ? bookById(pickedPost.bookId) : undefined;
  return (
    <Paper>
      {bar(next('완료', rating > 0 && comment.trim().length > 0, submit))}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ paddingBottom: 40 + insets.bottom }} keyboardShouldPersistTaps="handled">
          <StepHeading
            icon="award"
            label="베스트리더 어워드"
            title={'베스트리더 멤버에게 보낼\n평점 티켓을 작성해주세요.'}
            sub="해당 멤버에게 보낼 평점과 코멘트를 작성해주세요."
          />
          {pickedPost && ticketBook && reader && (
            <View style={{ marginTop: 34 * s }}>
              <ReportTicket
                to={reader.id}
                from={me}
                book={ticketBook}
                post={pickedPost}
                rating={rating}
                onRating={setRating}
                comment={comment}
                onComment={setComment}
                s={s}
              />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Paper>
  );
}

function Centered({ children }: { children: ReactNode }) {
  return <View style={styles.centered}>{children}</View>;
}

/** 서클 표지 작은 카드 */
function MiniCover({ circle, s }: { circle: Circle; s: number }) {
  return (
    <View style={[shadow.cover, { marginBottom: 34 * s }]}>
      <Image source={circleArt(circle)} style={{ width: 78 * s, height: 112 * s, borderRadius: 3 }} resizeMode="cover" />
    </View>
  );
}

function BookThumb({ book, active, s, onPress }: { book: Book; active: boolean; s: number; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={book.title}
      style={[styles.thumb, shadow.sticker, active ? styles.thumbOn : { opacity: 0.85 }]}
    >
      <Image source={bookCover(book)} style={{ width: 52 * s, height: 78 * s, borderRadius: 3 }} resizeMode="cover" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hintOver: { position: 'absolute', left: 0, top: 0, right: 0, borderColor: 'transparent', backgroundColor: 'transparent' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 60, paddingHorizontal: 16 },
  centerText: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 27, textAlign: 'center', color: colors.black },
  reviewWrap: { paddingHorizontal: 16, paddingTop: 30, gap: 22 },
  reviewTitle: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 32, color: colors.black },
  ratingBox: {
    alignItems: 'center',
    gap: 14,
    paddingVertical: 24,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.grayMid,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  required: { position: 'absolute', top: 10, right: 14, color: colors.required, fontFamily: fonts.medium },
  reviewInput: {
    minHeight: 150,
    fontFamily: fonts.medium,
    fontSize: 16,
    lineHeight: 24,
    color: colors.black,
    textAlignVertical: 'top',
    padding: 0,
  },
  bookRow: { flexDirection: 'row', justifyContent: 'center' },
  pickBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 14,
    backgroundColor: colors.white2,
    borderTopWidth: 0.5,
    borderTopColor: colors.grayMid,
  },
  thumb: { borderRadius: 4, padding: 2 },
  thumbOn: { backgroundColor: colors.white2, borderWidth: 1.5, borderColor: colors.main },
});
