import { router, useLocalSearchParams } from 'expo-router';
import { Fragment, useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/AuthParts';
import { Icon } from '@/components/Icon';
import { Paper } from '@/components/Paper';
import { pickPhoto } from '@/components/pickPhoto';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { imageSource } from '@/data/assets';
import { notify } from '@/components/notify';
import { useChat, type ChatMessage } from '@/data/chatStore';
import { parseDate, penColor, useClub } from '@/data/clubStore';
import { bookById, bookHeldBy, circles, hasRead, memberById } from '@/data/seed';
import { useCircle, useMe, useStore } from '@/data/store';
import type { Circle, MemberId, Post, PostType } from '@/data/types';
import { colors, fonts, radius, shadow } from '@/theme/tokens';

const TYPE_LABEL: Record<PostType, string> = { comment: '코멘트', question: '질문', vote: '투표', link: '링크' };
const WEEK = ['일', '월', '화', '수', '목', '금', '토'];

/**
 * 앱 활동 카드: 새 게시물을 하루 단위로 한 장에 묶어 대화 사이에 끼운다.
 * (게시물이 많아져도 대화가 묻히지 않게, 자세한 건 도서별 게시판에서 본다)
 */
type Item = ChatMessage | { id: string; kind: 'digest'; posts: Post[]; ts: number };

const postTs = (id: string) => {
  const n = parseInt(id.split('-')[1] ?? '', 36);
  return Number.isFinite(n) && n > 1e12 ? n : 0;
};

const dateLabel = (ts: number) => {
  const d = new Date(ts);
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEK[d.getDay()]}요일`;
};
const timeLabel = (ts: number) => {
  const d = new Date(ts);
  const h = d.getHours();
  return `${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
};
const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();
const shortDate = (date: string) => {
  const d = parseDate(date);
  return `${d.getMonth() + 1}.${d.getDate()}(${WEEK[d.getDay()]})`;
};
const dday = (date: string) => {
  const t = new Date();
  const today = new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime();
  const n = Math.round((parseDate(date).getTime() - today) / 86400000);
  return n === 0 ? 'D-DAY' : n > 0 ? `D-${n}` : `D+${-n}`;
};

/** 서클 단체 채팅방 (Figma에 없어 디자인 시스템에 맞춰 새로 설계) */
export default function ChatRoom() {
  const { circleId } = useLocalSearchParams<{ circleId: string }>();
  const circle = useCircle(circleId) ?? circles[0];
  const me = useMe();
  const insets = useSafeAreaInsets();
  const { data } = useStore();
  const { messagesOf, send, markRead } = useChat();
  const [text, setText] = useState('');
  const [sheet, setSheet] = useState<null | 'menu' | 'posts' | 'members'>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  const { schedules } = useClub();
  const [now] = useState(() => Date.now());
  const circlePosts = data.posts.filter((p) => circle.bookIds.includes(p.bookId));
  // 새 게시물(작성 시각이 있는 것)을 날짜별로 묶는다
  const byDay = new Map<string, Post[]>();
  for (const p of circlePosts) {
    const ts = postTs(p.id);
    if (!ts) continue;
    const key = new Date(ts).toDateString();
    byDay.set(key, [...(byDay.get(key) ?? []), p]);
  }
  const digests: Item[] = [...byDay.entries()].map(([key, posts]) => ({
    id: `digest-${key}`,
    kind: 'digest' as const,
    posts,
    ts: Math.max(...posts.map((p) => postTs(p.id))),
  }));
  const items: Item[] = [...messagesOf(circle.id), ...digests].sort((a, b) => a.ts - b.ts);
  // 다음 교환일 (공지사항 · 교환일정)
  const next = (schedules[circle.id] ?? []).find((x) => x.round > circle.round && parseDate(x.date, x.time).getTime() > now);

  const lastTs = items.length ? items[items.length - 1].ts : 0;
  useEffect(() => {
    if (me) markRead(circle.id, me);
    // 새 메시지가 오면 읽음 처리
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastTs, me, circle.id]);

  if (!me) return null;
  const myBook = bookHeldBy(circle, me);

  const submit = () => {
    if (!text.trim()) return;
    send(circle.id, me, { kind: 'text', text });
    setText('');
  };

  return (
    <Paper>
      <TopBar
        tone="main"
        title={`${circle.name}  ${circle.memberIds.length}`}
        right={
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Pressable onPress={() => router.push(`/notice/${circle.id}`)} hitSlop={10} accessibilityRole="button" accessibilityLabel="공지사항">
              <Icon name="notice" size={26} color={colors.white2} />
            </Pressable>
            <Pressable onPress={() => setSheet('members')} hitSlop={10} accessibilityRole="button" accessibilityLabel="멤버 보기">
              <Icon name="more" size={28} color={colors.white2} />
            </Pressable>
          </View>
        }
      />
      <Pressable onPress={() => router.push(`/notice/${circle.id}`)} style={[styles.notice, shadow.card]} accessibilityRole="button">
        <Icon name="calendar" size={20} color={colors.point} strokeWidth={2} />
        {next ? (
          <>
            <Txt variant="small" color={colors.ink} style={{ flex: 1 }} numberOfLines={1}>
              <Txt variant="smallBold" color={colors.ink}>{`${next.round}차 교환일 ${shortDate(next.date)} ${next.time}`}</Txt>
              {` · ${next.place}`}
            </Txt>
            <Txt variant="smallBold" color={colors.point}>
              {dday(next.date)}
            </Txt>
          </>
        ) : (
          <Txt variant="small" color={colors.ink} style={{ flex: 1 }}>
            <Txt variant="smallBold" color={colors.ink}>{`${circle.round}차 교환 중`}</Txt>
            {myBook ? ` · 내가 읽는 책 「${myBook.title}」` : ''}
          </Txt>
        )}
      </Pressable>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scroll}
          style={{ flex: 1 }}
          contentContainerStyle={styles.list}
          onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}
          keyboardShouldPersistTaps="handled"
        >
          {items.map((m, i) => {
            const prev = items[i - 1];
            const newDay = !prev || !sameDay(prev.ts, m.ts);
            const author = 'authorId' in m ? m.authorId : null;
            const prevAuthor = prev && !newDay && 'authorId' in prev && prev.kind !== 'post' ? prev.authorId : null;
            return (
              <Fragment key={m.id}>
                {newDay && (
                  <Txt variant="caption" color={colors.gray} style={styles.day}>
                    {dateLabel(m.ts)}
                  </Txt>
                )}
                {m.kind === 'system' ? (
                  <View style={styles.system}>
                    <Txt variant="caption" color={colors.main} style={{ textAlign: 'center', lineHeight: 18 }}>
                      {m.text}
                    </Txt>
                  </View>
                ) : m.kind === 'digest' ? (
                  <Digest posts={m.posts} circle={circle} me={me} />
                ) : (
                  <Bubble m={m} circle={circle} me={me} mine={author === me} showHead={author !== prevAuthor || m.kind === 'post'} />
                )}
              </Fragment>
            );
          })}
        </ScrollView>

        <View style={[styles.inputBar, { paddingBottom: insets.bottom + 10 }]}>
          <Pressable onPress={() => setSheet('menu')} style={styles.iconBtn} accessibilityRole="button" accessibilityLabel="첨부">
            <Icon name="plus" size={26} color={colors.ink} strokeWidth={2} />
          </Pressable>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="메시지 입력"
            placeholderTextColor={colors.gray}
            style={styles.input}
            multiline
            onKeyPress={(e) => {
              // 웹: Enter 전송, Shift+Enter 줄바꿈
              const ne = e.nativeEvent as unknown as { key: string; shiftKey?: boolean };
              if (Platform.OS === 'web' && ne.key === 'Enter' && !ne.shiftKey) {
                (e as unknown as { preventDefault: () => void }).preventDefault();
                submit();
              }
            }}
            accessibilityLabel="메시지"
          />
          <Pressable
            onPress={submit}
            disabled={!text.trim()}
            style={[styles.sendBtn, !text.trim() && { backgroundColor: colors.grayMid }]}
            accessibilityRole="button"
            accessibilityLabel="보내기"
          >
            <Icon name="send" size={20} color={colors.white} strokeWidth={2} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <Sheet visible={sheet !== null} onClose={() => setSheet(null)}>
        {sheet === 'menu' && (
          <>
            <SheetRow
              icon="image"
              label="앨범에서 사진 선택"
              onPress={async () => {
                setSheet(null);
                const uri = await pickPhoto('library', [4, 3]);
                if (uri) send(circle.id, me, { kind: 'image', uri });
              }}
            />
            <SheetRow
              icon="camera"
              label="사진 촬영"
              onPress={async () => {
                setSheet(null);
                const uri = await pickPhoto('camera', [4, 3]);
                if (uri) send(circle.id, me, { kind: 'image', uri });
              }}
            />
            <SheetRow icon="attachment" label="게시물 공유하기" onPress={() => setSheet('posts')} />
          </>
        )}
        {sheet === 'posts' && (
          <>
            <Txt variant="bodyBold" color={colors.ink} style={{ marginBottom: 8 }}>
              공유할 게시물
            </Txt>
            <ScrollView style={{ maxHeight: 360 }}>
              {[...circlePosts]
                .filter((p) => {
                  const b = bookById(p.bookId);
                  return b && hasRead(circle, b, me);
                })
                .reverse()
                .map((p) => (
                <Pressable
                  key={p.id}
                  onPress={() => {
                    send(circle.id, me, { kind: 'post', postId: p.id });
                    setSheet(null);
                  }}
                  style={styles.postRow}
                  accessibilityRole="button"
                >
                  <View style={[styles.dot, { backgroundColor: penColor(p.authorId, circle.id) }]} />
                  <View style={{ flex: 1 }}>
                    <Txt variant="body" color={colors.ink} numberOfLines={1}>
                      {p.title || p.body}
                    </Txt>
                    <Txt variant="caption" color={colors.gray}>
                      {`${bookById(p.bookId)?.title ?? ''} p.${p.page} · ${TYPE_LABEL[p.type]} · ${memberById(p.authorId).name}`}
                    </Txt>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </>
        )}
        {sheet === 'members' && (
          <>
            <Txt variant="bodyBold" color={colors.ink} style={{ marginBottom: 8 }}>
              {`멤버 ${circle.memberIds.length}`}
            </Txt>
            {circle.memberIds.map((id) => {
              const mm = memberById(id);
              const b = bookHeldBy(circle, id);
              return (
                <View key={id} style={styles.postRow}>
                  <Avatar id={id} size={40} ring={false} color={penColor(id, circle.id)} />
                  <View style={{ flex: 1 }}>
                    <Txt variant="bodyBold" color={colors.ink}>
                      {mm.name}
                      {id === me ? ' (나)' : ''}
                      {mm.isAdmin ? (
                        <Txt variant="caption" color={colors.main}>
                          {'  관리자'}
                        </Txt>
                      ) : null}
                    </Txt>
                    {b && (
                      <Txt variant="caption" color={colors.gray}>
                        {`읽는 중 「${b.title}」`}
                      </Txt>
                    )}
                  </View>
                </View>
              );
            })}
            <Txt variant="caption" color={colors.gray} style={{ marginTop: 10 }}>
              서버가 없는 시연 버전이라 메시지는 이 기기에만 저장돼요.
            </Txt>
          </>
        )}
      </Sheet>
    </Paper>
  );
}

function Bubble({
  m,
  circle,
  me,
  mine,
  showHead,
}: {
  m: Exclude<ChatMessage, { kind: 'system' }>;
  circle: Circle;
  me: MemberId;
  mine: boolean;
  showHead: boolean;
}) {
  const author = memberById(m.authorId);
  const body =
    m.kind === 'text' ? (
      <View style={[styles.bubble, mine ? styles.mine : [styles.theirs, shadow.card]]}>
        <Txt variant="body" color={mine ? colors.white : colors.ink} style={{ fontSize: 15, lineHeight: 22 }}>
          {m.text}
        </Txt>
      </View>
    ) : m.kind === 'image' ? (
      <Image source={{ uri: m.uri }} style={styles.photo} />
    ) : (
      <PostCard postId={m.postId} circle={circle} me={me} />
    );
  const time = (
    <Txt variant="caption" color={colors.gray} style={{ fontSize: 11, flexShrink: 0 }}>
      {timeLabel(m.ts)}
    </Txt>
  );

  if (mine) {
    return (
      <View style={[styles.rowMine, !showHead && { marginTop: -8 }]}>
        {time}
        {body}
      </View>
    );
  }
  return (
    <View style={[styles.rowTheirs, !showHead && { marginTop: -8 }]}>
      <View style={{ width: 36 }}>
        {showHead && <Avatar id={m.authorId as MemberId} size={36} ring={false} color={penColor(m.authorId, circle.id)} />}
      </View>
      <View style={{ flexShrink: 1, gap: 6 }}>
        {showHead && (
          <Txt variant="captionBold" color={colors.ink} style={{ fontSize: 13 }}>
            {author.name}
          </Txt>
        )}
        <View style={styles.bodyRow}>
          {body}
          {time}
        </View>
      </View>
    </View>
  );
}

/** 이 책을 내 차례에 읽었는지 (아직이면 게시물 내용을 가린다) */
const canSee = (circle: Circle, bookId: string, me: MemberId) => {
  const b = bookById(bookId);
  return !!b && hasRead(circle, b, me);
};

const lockedNotice = (title: string) =>
  notify(`아직 읽지 않은 책이에요\n「${title}」은 내 차례가 되면 게시물을 볼 수 있어요.`);

/** 공유된 게시물 카드 (작게). 아직 안 읽은 책이면 내용 대신 잠금 */
function PostCard({ postId, circle, me }: { postId: string; circle: Circle; me: MemberId }) {
  const { data } = useStore();
  const p = data.posts.find((x) => x.id === postId);
  if (!p) {
    return (
      <View style={[styles.card, shadow.card]}>
        <Txt variant="small" color={colors.gray}>
          삭제된 게시물이에요.
        </Txt>
      </View>
    );
  }
  const title = bookById(p.bookId)?.title ?? '';
  const open = canSee(circle, p.bookId, me);
  return (
    <Pressable
      onPress={() => (open ? router.push(`/post/${p.id}`) : lockedNotice(title))}
      style={[styles.card, shadow.card]}
      accessibilityRole="button"
      accessibilityLabel={open ? `${title} p.${p.page} 게시물 보기` : `${title} 게시물, 아직 읽지 않은 책이라 잠겨 있어요`}
    >
      {open && p.image ? (
        <Image source={imageSource(p.image)} style={styles.thumb} />
      ) : (
        <View style={[styles.thumb, { backgroundColor: open ? penColor(p.authorId, circle.id) : colors.grayMid }]}>
          {!open && <Icon name="lock" size={20} color={colors.white} />}
        </View>
      )}
      <View style={{ flex: 1, gap: 2 }}>
        <Txt variant="captionBold" color={colors.point} style={{ fontSize: 11 }}>
          {`${title} p.${p.page} · ${TYPE_LABEL[p.type]}`}
        </Txt>
        <Txt variant="smallBold" color={open ? colors.ink : colors.gray} numberOfLines={1}>
          {open ? p.title || p.body : '아직 읽지 않은 책이에요'}
        </Txt>
      </View>
      <Icon name={open ? 'chevron-right' : 'lock'} size={18} color={colors.gray} />
    </Pressable>
  );
}

/** 하루치 새 게시물 묶음: 책 이름을 누르면 그 도서별 게시판으로 */
function Digest({ posts, circle, me }: { posts: Post[]; circle: Circle; me: MemberId }) {
  const byBook = new Map<string, number>();
  posts.forEach((p) => byBook.set(p.bookId, (byBook.get(p.bookId) ?? 0) + 1));
  const writers = [...new Set(posts.map((p) => p.authorId))];
  return (
    <View style={styles.digest}>
      <View style={styles.digestHead}>
        <View style={{ flexDirection: 'row' }}>
          {writers.map((id, i) => (
            <View key={id} style={[styles.dot, { backgroundColor: penColor(id, circle.id), marginLeft: i ? -4 : 0 }]} />
          ))}
        </View>
        <Txt variant="captionBold" color={colors.ink}>
          {`새 게시물 ${posts.length}개`}
        </Txt>
      </View>
      <View style={styles.chips}>
        {[...byBook.entries()].map(([bookId, n]) => {
          const title = bookById(bookId)?.title ?? '';
          const open = canSee(circle, bookId, me);
          return (
            <Pressable
              key={bookId}
              onPress={() => (open ? router.push(`/book/${bookId}`) : lockedNotice(title))}
              style={[styles.chip, !open && { borderColor: colors.grayMid }]}
              accessibilityRole="button"
              accessibilityLabel={open ? `${title} 게시판 열기, 새 게시물 ${n}개` : `${title}, 아직 읽지 않은 책`}
            >
              {!open && <Icon name="lock" size={12} color={colors.gray} />}
              <Txt variant="caption" color={open ? colors.main : colors.gray}>
                {`「${title}」 ${n}`}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function Sheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.dim} onPress={onClose} accessibilityLabel="닫기">
        <Pressable style={[styles.sheet, { paddingBottom: insets.bottom + 24 }]} onPress={() => {}}>
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function SheetRow({ icon, label, onPress }: { icon: 'image' | 'attachment' | 'camera'; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.sheetRow} accessibilityRole="button">
      <Icon name={icon} size={24} color={colors.ink} strokeWidth={2} />
      <Txt variant="body" color={colors.ink}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radius.card,
    backgroundColor: colors.white2,
  },
  list: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16, gap: 14 },
  day: { alignSelf: 'center', marginTop: 4 },
  system: { alignSelf: 'center', maxWidth: 330, backgroundColor: 'rgba(53, 67, 139, 0.1)', borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 6 },
  rowTheirs: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingRight: 40 },
  rowMine: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'flex-end', gap: 6, paddingLeft: 60 },
  bodyRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, flexShrink: 1 },
  theirs: { backgroundColor: colors.white2, borderTopLeftRadius: 4, borderTopRightRadius: 15, borderBottomLeftRadius: 15, borderBottomRightRadius: 15 },
  mine: { backgroundColor: colors.main, borderTopLeftRadius: 15, borderTopRightRadius: 4, borderBottomLeftRadius: 15, borderBottomRightRadius: 15 },
  photo: { width: 180, height: 180, borderRadius: radius.photo, backgroundColor: colors.grayLight },
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, width: 240, paddingVertical: 8, paddingHorizontal: 10, borderRadius: radius.card, backgroundColor: colors.white2 },
  thumb: { width: 36, height: 36, borderRadius: radius.sticker, alignItems: 'center', justifyContent: 'center' },
  digest: { alignSelf: 'center', maxWidth: 340, gap: 8, paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.card, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.main, backgroundColor: colors.white2 },
  digestHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.main },
  dot: { width: 12, height: 12, borderRadius: 6 },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 10,
    backgroundColor: colors.white2,
    ...shadow.panel,
  },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    borderRadius: radius.input,
    backgroundColor: colors.grayLight,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 12,
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.ink,
    outlineStyle: 'none',
  } as object,
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.main, alignItems: 'center', justifyContent: 'center' },
  dim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.white2, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, paddingHorizontal: 24, paddingTop: 24 },
  sheetRow: { flexDirection: 'row', alignItems: 'center', gap: 14, height: 52 },
  postRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: colors.grayMid },
});
