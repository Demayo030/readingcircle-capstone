import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Image, Platform, Pressable, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { penOfBook } from '@/data/clubStore';
import { memberById } from '@/data/seed';
import type { MemberId, Post, Reply } from '@/data/types';
import { colors, fonts, radius, shadow } from '@/theme/tokens';
import { Avatar } from './AuthParts';
import { Icon } from './Icon';
import { Txt, TxtInput } from './Txt';

export const TYPE_LABEL = { comment: '댓글', question: '질문', vote: '투표', link: '링크' } as const;

/** 댓글 종류 칩 (댓글/질문/투표/링크) */
export function TypeChip({ label }: { label: string }) {
  return (
    <View style={styles.chip}>
      <Txt variant="caption" color={colors.ink}>
        {label}
      </Txt>
    </View>
  );
}

/** 제목 옆 페이지 배지 "P.120" */
export function PageBadge({ page }: { page: number }) {
  return (
    <View style={styles.badge}>
      <Txt style={styles.badgeText} color={colors.ink}>
        P.{page}
      </Txt>
    </View>
  );
}

/** Avatar Block: 프로필 사진(펜 색 테두리) + 이름 + 날짜 */
export function AvatarBlock({ memberId, date, bookId }: { memberId: MemberId; date: string; bookId?: string }) {
  const m = memberById(memberId);
  return (
    <View style={styles.avatarRow}>
      <Avatar id={memberId} size={40} border={2} color={penOfBook(memberId, bookId)} />
      <View style={{ gap: 2 }}>
        <Txt variant="bodyBold" color={colors.ink} style={{ lineHeight: 22 }}>
          {m.name}
        </Txt>
        <Txt variant="small" color={colors.gray}>
          {date}
        </Txt>
      </View>
    </View>
  );
}

/** 댓글 사진 (가로 꽉 차는 둥근 사진) */
/** 사진의 원래 가로세로 비율 (모르면 null) */
export function useImageRatio(source: ImageSourcePropType | undefined): number | null {
  const uri = source && typeof source === 'object' && !Array.isArray(source) && 'uri' in source ? (source.uri ?? null) : null;
  const [ratio, setRatio] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    const done = (w: number, h: number) => alive && w > 0 && h > 0 && setRatio(w / h);
    if (typeof source === 'number') {
      const r = Image.resolveAssetSource?.(source);
      if (r?.width && r?.height) done(r.width, r.height);
      else if (r?.uri) Image.getSize(r.uri, done, () => undefined);
    } else if (uri) {
      Image.getSize(uri, done, () => undefined);
    }
    return () => {
      alive = false;
    };
    // source 객체는 렌더마다 새로 만들어지므로 uri/숫자로만 비교한다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeof source === 'number' ? source : uri]);
  return ratio;
}

/**
 * 게시물 사진: 사용자가 올린(자른) 사진의 원래 비율 그대로 잘리지 않게 보여준다.
 * 비율을 알기 전에는 height 높이로 잠깐 자리만 잡고, 너무 긴 사진은 maxHeight 안에 다 들어가게 줄인다.
 */
export function PostPhoto({
  source,
  height = 85,
  maxHeight = 520,
}: {
  source: ImageSourcePropType;
  height?: number;
  maxHeight?: number;
}) {
  const ratio = useImageRatio(source);
  // 웹에서는 aspectRatio만으로는 사진 원래 높이가 그대로 들어가서, 받은 폭으로 높이를 직접 계산한다
  const [boxW, setBoxW] = useState(0);
  if (!ratio) return <Image source={source} style={[styles.photo, { height }]} resizeMode="cover" />;
  const h = boxW ? Math.min(boxW / ratio, maxHeight) : height;
  const w = boxW ? Math.min(boxW, h * ratio) : undefined;
  return (
    <View onLayout={(e) => setBoxW(e.nativeEvent.layout.width)} style={{ width: '100%', alignItems: 'center' }}>
      <Image source={source} style={[styles.photo, { width: w ?? '100%', height: h }]} resizeMode="cover" />
    </View>
  );
}

/** 답글 목록 카드 (#F7E4DC) */
/**
 * 알림을 타고 들어왔을 때 해당 댓글·답글을 파란 배경으로 잠깐 강조했다가 사라지게 한다.
 */
export function Flash({
  on,
  children,
  style,
  onLayout,
}: {
  on: boolean;
  children: ReactNode;
  style?: object;
  onLayout?: (y: number) => void;
}) {
  const [v] = useState(() => new Animated.Value(on ? 1 : 0));
  useEffect(() => {
    if (!on) return;
    const a = Animated.sequence([
      Animated.delay(900),
      Animated.timing(v, { toValue: 0, duration: 1200, useNativeDriver: false }),
    ]);
    a.start();
    return () => a.stop();
  }, [on, v]);
  const bg = v.interpolate({ inputRange: [0, 1], outputRange: ['rgba(188,197,224,0)', 'rgba(188,197,224,0.75)'] });
  return (
    <Animated.View
      style={[style, { backgroundColor: bg, borderRadius: 8 }]}
      onLayout={onLayout ? (e) => onLayout(e.nativeEvent.layout.y) : undefined}
    >
      {children}
    </Animated.View>
  );
}

export function ReplyList({
  replies,
  post,
  focusId,
  onFocusLayout,
}: {
  replies: Reply[];
  post: Post;
  focusId?: string;
  onFocusLayout?: (y: number) => void;
}) {
  return (
    <View>
      <Txt variant="bodyBold" style={styles.replyTitle}>
        답글 {replies.length}
      </Txt>
      {replies.length > 0 && (
        <View style={styles.replyCard}>
          {replies.map((r) => {
            const isAuthor = r.authorId === post.authorId;
            const name = memberById(r.authorId).name + (isAuthor ? '(작성자)' : '');
            return (
              <Flash
                key={r.id}
                on={r.id === focusId}
                style={styles.replyRow}
                onLayout={r.id === focusId ? onFocusLayout : undefined}
              >
                <Icon name="reply-arrow" size={16} color={colors.point} />
                <View style={{ flex: 1 }}>
                  <Txt variant="smallBold" color={isAuthor ? colors.point : colors.black}>
                    {name}
                  </Txt>
                  <Txt variant="small" color={colors.ink}>
                    {r.text}
                  </Txt>
                </View>
              </Flash>
            );
          })}
        </View>
      )}
    </View>
  );
}

/** 하단 댓글 입력창 (1:262) */
export function ReplyInput({ onSend, onFocus }: { onSend: (text: string) => void; onFocus?: () => void }) {
  const [text, setText] = useState('');
  const insets = useSafeAreaInsets();
  const send = () => {
    if (!text.trim()) return;
    onSend(text);
    setText('');
  };
  return (
    <View style={[styles.inputBar, { paddingBottom: 18 + insets.bottom }]}>
      <TxtInput
        value={text}
        onChangeText={setText}
        placeholder="답글을 입력해주세요."
        placeholderTextColor={colors.gray}
        style={[styles.input, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
        onSubmitEditing={send}
        onFocus={onFocus}
        returnKeyType="send"
        submitBehavior="submit"
      />
      <Pressable onPress={send} hitSlop={10} accessibilityRole="button" accessibilityLabel="답글 보내기">
        <Icon name="send" size={28} color={text.trim() ? colors.main : colors.gray} strokeWidth={1.6} />
      </Pressable>
    </View>
  );
}

/** 투표 카드 (1:3178) */
export function VoteCard({ post, me, onVote }: { post: Post; me: MemberId | null; onVote: (optionId: string | null) => void }) {
  const options = post.options ?? [];
  const myChoice = options.find((o) => me && o.voterIds.includes(me))?.id ?? null;
  const [picked, setPicked] = useState<string | null>(null);
  const voted = myChoice !== null;
  // 투표를 올린 사람은 직접 투표하지 않아도 항목별 결과를 계속 볼 수 있다
  const showCounts = voted || (!!me && me === post.authorId);
  const participants = new Set(options.flatMap((o) => o.voterIds)).size;

  return (
    <View style={styles.voteCard}>
      <View style={styles.voteHeader}>
        <View style={styles.voteHeaderLeft}>
          <Icon name="archive" size={14} color={colors.ink} />
          <Txt variant="captionBold" color={colors.ink}>
            투표
          </Txt>
        </View>
        <Txt variant="caption" color={colors.gray}>
          {participants}명 참여
        </Txt>
      </View>

      {options.map((o) => {
        const active = voted ? o.id === myChoice : o.id === picked;
        return (
          <Pressable
            key={o.id}
            disabled={voted}
            onPress={() => setPicked(o.id)}
            style={[styles.option, active && styles.optionActive]}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
          >
            <Txt variant="small" color={active ? colors.white2 : colors.black} style={{ flex: 1 }}>
              {o.label}
            </Txt>
            {showCounts && (
              <View style={styles.optionCount}>
                <Txt variant="captionBold" color={active ? colors.white2 : colors.gray}>
                  {o.voterIds.length}명
                </Txt>
                {voted && active && <Icon name="check" size={20} color={colors.white2} />}
              </View>
            )}
          </Pressable>
        );
      })}

      <Pressable
        onPress={() => {
          if (voted) {
            setPicked(null);
            onVote(null);
          } else if (picked) {
            onVote(picked);
          }
        }}
        disabled={!voted && !picked}
        style={[styles.voteButton, { backgroundColor: voted || picked ? colors.dark : colors.grayMid }]}
        accessibilityRole="button"
      >
        <Txt variant="bodyBold" color={voted || picked ? colors.white2 : colors.black}>
          {voted ? '다시 투표하기' : '투표하기'}
        </Txt>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.chip,
    backgroundColor: 'rgba(63,58,51,0.08)',
  },
  badge: {
    borderWidth: 1,
    borderColor: 'rgba(63,58,51,0.45)',
    borderRadius: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: { fontFamily: fonts.medium, fontSize: 10 },
  avatarRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  photo: { width: '100%', borderRadius: radius.photo, backgroundColor: colors.grayLight },
  replyTitle: { marginBottom: 20 },
  replyCard: { backgroundColor: colors.replyBg, borderRadius: radius.card, paddingHorizontal: 15, paddingVertical: 20, gap: 19 },
  replyRow: { flexDirection: 'row', gap: 2 },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingTop: 18,
    backgroundColor: colors.white2,
    borderTopWidth: 0.8,
    borderTopColor: colors.grayMid,
  },
  input: {
    flex: 1,
    height: 42,
    borderRadius: radius.input,
    backgroundColor: colors.grayLight,
    paddingHorizontal: 15,
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.black,
  },
  voteCard: {
    borderRadius: radius.card,
    borderWidth: 0.3,
    borderColor: 'rgba(63,58,51,0.1)',
    backgroundColor: 'rgba(255,255,255,0.35)',
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 19,
    gap: 10,
    ...shadow.card,
  },
  voteHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  voteHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  option: {
    minHeight: 51,
    borderRadius: radius.option,
    backgroundColor: colors.grayLight,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },
  optionActive: { backgroundColor: colors.main },
  optionCount: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  voteButton: { height: 51, borderRadius: radius.option, alignItems: 'center', justifyContent: 'center' },
});
