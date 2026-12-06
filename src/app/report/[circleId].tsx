import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArchiveCard, TypeTabs, type ArchiveTab } from '@/components/ArchiveParts';
import { useFrame, useScale } from '@/components/Frame';
import { Paper } from '@/components/Paper';
import { Carousel, CoverCard, MemberCard, Stars, StepHeading, WideButton } from '@/components/ReportParts';
import { ReportTicket } from '@/components/ReportTicket';
import { TopBar, TopBarAction } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { circleArt, coverImages } from '@/data/assets';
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
 * 시작 안내 → 베스트북 → 워스트북 → 도서별 총평(별점+글) → 베스트리더(멤버 → 게시물 → 평점 티켓) → 완료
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
  // 캐러셀 위치(넘기기)와 선택(체크)은 따로 관리한다. 체크는 누른 항목에만 붙는다.
  const [bestIdx, setBestIdx] = useState(0);
  const [worstIdx, setWorstIdx] = useState(0);
  const [bestId, setBestId] = useState<string | null>(null);
  const [worstId, setWorstId] = useState<string | null>(null);
  const [readerId, setReaderId] = useState<string | null>(null);
  /** 게시물을 눌렀을 때 아래에 뜨는 '게시물 보러가기 / 선택하기' 팝업의 대상 (6:9453) */
  const [focusPost, setFocusPost] = useState<string | null>(null);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [reviews, setReviews] = useState<Record<string, BookReview>>({});
  const [editing, setEditing] = useState<BookReview>({ rating: 0, text: '' });
  const [readerIdx, setReaderIdx] = useState(0);
  const [postBookIdx, setPostBookIdx] = useState(0);
  const [postTab, setPostTab] = useState<ArchiveTab>('all');
  const [picked, setPicked] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  // 게시물 보기 화면에서 오른쪽 위 체크로 고르고 돌아온 경우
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

  const bestBook = books.find((b) => b.id === bestId);
  const worstBook = books.find((b) => b.id === worstId);
  const reviewBook = books[reviewIdx];
  const doneCount = books.filter((b) => reviews[b.id]).length;
  const reader = others.find((m) => m.id === readerId);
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

  const chooseReader = (id: string) => {
    setReaderId((cur) => {
      if (cur !== id) setPicked(null);
      return id;
    });
  };

  const submit = () => {
    if (!pickedPost || !reader || !bestBook || !worstBook) return;
    // 시연용: 방장이 제출하면 다른 멤버는 예시 리포트로 채워져 바로 독서 리포트가 도착한다
    submitReport(circle.id, me, {
      bestBookId: bestBook.id,
      worstBookId: worstBook.id,
      reviews,
      bestReader: { memberId: reader.id, postId: pickedPost.id, rating, comment: comment.trim() },
    }, sampleReports(circle.id, { bookIds: circle.bookIds, posts: data.posts }));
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
          <Txt style={styles.centerText}>{`축하해요!\n'${circle.name}' 그룹의 교환독서가 종료되었어요.\n간단한 소감을 남기러 가볼까요?`}</Txt>
        </Centered>
      </Paper>
    );
  }

  // ── 완료 (1:14753) ──
  if (step === 'done') {
    return (
      <Paper>
        {bar(next('완료', true, () => router.replace('/home')), '리포트 작성', null)}
        <Centered>
          <MiniCover circle={circle} s={s} />
          <Txt style={styles.centerText}>{'리포트 작성이 완료되었어요.\n모든 멤버가 작성을 완료하면\n독서 리포트를 전송해 드릴게요!'}</Txt>
        </Centered>
      </Paper>
    );
  }

  // ── 베스트북 / 워스트북 (1:7334, 1:7825) ──
  if (step === 'best' || step === 'worst') {
    const best = step === 'best';
    return (
      <Paper>
        {bar(next('다음', best ? !!bestId : !!worstId, () => go(best ? 'worst' : 'reviews')))}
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
              // 가운데 표지를 누르면 선택(체크), 다시 누르면 해제. 옆으로 넘겨도 체크는 그대로.
              onPressActive={(b) => (best ? setBestId : setWorstId)((cur) => (cur === b.id ? null : b.id))}
              itemLabel={(b) => `${b.title}${(best ? bestId : worstId) === b.id ? ', 선택됨' : ', 눌러서 선택'}`}
              renderItem={(b) => <CoverCard book={b} checked={(best ? bestId : worstId) === b.id} s={s} />}
            />
          </View>
          <Txt variant="small" color={colors.gray} style={styles.hint}>
            {(best ? bestId : worstId) ? ' ' : '옆으로 넘겨 보고, 표지를 눌러 선택해주세요.'}
          </Txt>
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
              <Stars value={editing.rating} onChange={(v) => setEditing((e) => ({ ...e, rating: v }))} size={44 * s} gap={9 * s} />
            </View>
            <TextInput
              value={editing.text}
              onChangeText={(t) => setEditing((e) => ({ ...e, text: t.slice(0, 100) }))}
              placeholder="총평을 작성해주세요. *"
              placeholderTextColor={colors.gray}
              multiline
              style={[styles.reviewInput, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
            />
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
          <StepHeading icon="award" label="베스트리더 어워드" title={`'${circle.name}' 교환독서에서\n가장 활약한 멤버를 선택해주세요.`} />
          <View style={{ marginTop: 50 * s }}>
            <Carousel
              items={others}
              index={readerIdx}
              onIndex={setReaderIdx}
              width={width}
              itemWidth={264 * s}
              gap={30 * s}
              onPressActive={(m) => chooseReader(m.id)}
              itemLabel={(m) => `${m.name}${readerId === m.id ? ', 선택됨' : ', 눌러서 선택'}`}
              renderItem={(m) => <MemberCard member={m} checked={readerId === m.id} s={s} />}
            />
          </View>
          <Txt variant="small" color={colors.gray} style={styles.hint}>
            {readerId ? ' ' : '옆으로 넘겨 보고, 카드를 눌러 선택해주세요.'}
          </Txt>
        </ScrollView>
      </Paper>
    );
  }

  // ── 베스트리더: 게시물 고르기 (1:7414 ~ 6:9738) ──
  if (step === 'post') {
    return (
      <Paper>
        {bar(next('다음', !!picked, () => go('ticket')))}
        <ScrollView contentContainerStyle={{ paddingBottom: 110 + insets.bottom }}>
          <StepHeading icon="award" label="베스트리더 어워드" title={'해당 멤버가 남긴 가장 인상 깊은\n게시물을 선택해주세요.'} />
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
                {`${reader?.name ?? ""}님이 이 책에 남긴 게시물이 없어요.`}
              </Txt>
            ) : (
              readerPosts.map((p) => (
                <ArchiveCard
                  key={p.id}
                  post={p}
                  replyCount={replyCount(p.id)}
                  s={s}
                  selected={p.id === focusPost}
                  checked={p.id === picked}
                  onPress={() => setFocusPost((cur) => (cur === p.id ? null : p.id))}
                />
              ))
            )}
          </View>
        </ScrollView>
        {/* 게시물을 누르면: 게시물 보러가기 / 선택하기 (리포트작성14, 6:9453) */}
        {focusPost && (
          <View style={[styles.pickBar, { paddingBottom: 12 + Math.max(insets.bottom, 8) }]}>
            <WideButton
              label="게시물 보러가기"
              variant="soft"
              style={{ flex: 1 }}
              onPress={() => router.push({ pathname: '/post/[postId]', params: { postId: focusPost, pickFor: circle.id } })}
            />
            <WideButton
              label="선택하기"
              style={{ flex: 1 }}
              onPress={() => {
                setPicked(focusPost);
                setFocusPost(null);
              }}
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
          <StepHeading icon="award" label="베스트리더 어워드" title={'베스트리더 멤버에게 보낼\n평점 티켓을 작성해주세요.'} />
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
      <Image source={coverImages[book.cover]} style={{ width: 52 * s, height: 78 * s, borderRadius: 3 }} resizeMode="cover" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
  required: { position: 'absolute', top: 10, right: 14, color: '#E5484D', fontFamily: fonts.bold },
  reviewInput: {
    minHeight: 150,
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 22,
    color: colors.black,
    textAlignVertical: 'top',
    padding: 0,
  },
  bookRow: { flexDirection: 'row', justifyContent: 'center' },
  hint: { textAlign: 'center', marginTop: 6 },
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
