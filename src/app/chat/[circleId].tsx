import { router, useLocalSearchParams } from 'expo-router';
import { Fragment, useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/AuthParts';
import { Icon } from '@/components/Icon';
import { Paper } from '@/components/Paper';
import { pickProfilePhoto } from '@/components/pickPhoto';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { imageSource } from '@/data/assets';
import { useChat, type ChatMessage } from '@/data/chatStore';
import { bookById, bookHeldBy, circles, memberById } from '@/data/seed';
import { useMe, useStore } from '@/data/store';
import type { MemberId, Post, PostType } from '@/data/types';
import { colors, fonts, radius, shadow } from '@/theme/tokens';

const TYPE_LABEL: Record<PostType, string> = { comment: '코멘트', question: '질문', vote: '투표', link: '링크' };
const WEEK = ['일', '월', '화', '수', '목', '금', '토'];

/** 앱 활동(새 게시물) 카드: 게시물 id에 든 작성 시각으로 대화 사이에 끼운다 */
type Item = ChatMessage | { id: string; kind: 'activity'; post: Post; ts: number };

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

/** 서클 단체 채팅방 (Figma에 없어 디자인 시스템에 맞춰 새로 설계) */
export default function ChatRoom() {
  const { circleId } = useLocalSearchParams<{ circleId: string }>();
  const circle = circles.find((c) => c.id === circleId) ?? circles[0];
  const me = useMe();
  const insets = useSafeAreaInsets();
  const { data } = useStore();
  const { messagesOf, send, markRead } = useChat();
  const [text, setText] = useState('');
  const [sheet, setSheet] = useState<null | 'menu' | 'posts' | 'members'>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  const circlePosts = data.posts.filter((p) => circle.bookIds.includes(p.bookId));
  const items: Item[] = [
    ...messagesOf(circle.id),
    ...circlePosts.filter((p) => postTs(p.id) > 0).map((p) => ({ id: `act-${p.id}`, kind: 'activity' as const, post: p, ts: postTs(p.id) })),
  ].sort((a, b) => a.ts - b.ts);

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
          <Pressable onPress={() => setSheet('members')} hitSlop={10} accessibilityRole="button" accessibilityLabel="멤버 보기">
            <Icon name="more" size={28} color={colors.white2} />
          </Pressable>
        }
      />
      <View style={[styles.notice, shadow.card]}>
        <Icon name="calendar" size={20} color={colors.point} strokeWidth={2} />
        <Txt variant="small" color={colors.ink} style={{ flex: 1 }}>
          <Txt variant="smallBold" color={colors.ink}>{`${circle.round}차 교환 중`}</Txt>
          {myBook ? ` · 내가 읽는 책 「${myBook.title}」` : ''}
        </Txt>
      </View>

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
                ) : m.kind === 'activity' ? (
                  <Activity post={m.post} />
                ) : (
                  <Bubble m={m} mine={author === me} showHead={author !== prevAuthor || m.kind === 'post'} />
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
              label="사진 보내기"
              onPress={async () => {
                setSheet(null);
                const uri = await pickProfilePhoto();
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
              {[...circlePosts].reverse().map((p) => (
                <Pressable
                  key={p.id}
                  onPress={() => {
                    send(circle.id, me, { kind: 'post', postId: p.id });
                    setSheet(null);
                  }}
                  style={styles.postRow}
                  accessibilityRole="button"
                >
                  <View style={[styles.dot, { backgroundColor: memberById(p.authorId).color }]} />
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
                  <Avatar id={id} size={40} ring={false} />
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

function Bubble({ m, mine, showHead }: { m: Exclude<ChatMessage, { kind: 'system' }>; mine: boolean; showHead: boolean }) {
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
      <PostCard postId={m.postId} />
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
      <View style={{ width: 36 }}>{showHead && <Avatar id={m.authorId as MemberId} size={36} ring={false} />}</View>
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

function PostCard({ postId }: { postId: string }) {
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
  return (
    <Pressable onPress={() => router.push(`/post/${p.id}`)} style={[styles.card, shadow.card]} accessibilityRole="button">
      {p.image ? (
        <Image source={imageSource(p.image)} style={styles.thumb} />
      ) : (
        <View style={[styles.thumb, { backgroundColor: memberById(p.authorId).color }]} />
      )}
      <View style={{ flex: 1, gap: 3 }}>
        <Txt variant="captionBold" color={colors.point} style={{ fontSize: 11 }}>
          {`${bookById(p.bookId)?.title ?? ''} p.${p.page} · ${TYPE_LABEL[p.type]}`}
        </Txt>
        <Txt variant="smallBold" color={colors.ink} numberOfLines={1}>
          {p.title || p.body}
        </Txt>
        <Txt variant="caption" color={colors.main}>
          게시물 보기 ›
        </Txt>
      </View>
    </Pressable>
  );
}

function Activity({ post }: { post: Post }) {
  const name = memberById(post.authorId).name;
  return (
    <Pressable onPress={() => router.push(`/post/${post.id}`)} style={styles.activity} accessibilityRole="button">
      <View style={[styles.dot, { backgroundColor: memberById(post.authorId).color }]} />
      <Txt variant="caption" color={colors.ink} style={{ flexShrink: 1 }}>
        {`${name}님이 「${bookById(post.bookId)?.title ?? ''}」 p.${post.page}에 ${TYPE_LABEL[post.type]} 스티커를 붙였어요 `}
        <Txt variant="captionBold" color={colors.main}>
          보기
        </Txt>
      </Txt>
    </Pressable>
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

function SheetRow({ icon, label, onPress }: { icon: 'image' | 'attachment'; label: string; onPress: () => void }) {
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
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, width: 250, padding: 10, borderRadius: radius.card, backgroundColor: colors.white2 },
  thumb: { width: 54, height: 54, borderRadius: radius.sticker, borderWidth: 2, borderColor: colors.white, transform: [{ rotate: '-5deg' }] },
  activity: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    maxWidth: 360,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.card,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.main,
    backgroundColor: colors.white2,
  },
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
