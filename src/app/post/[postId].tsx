import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type ScrollViewInstance,
} from 'react-native';

import { KeyboardScrollView } from '@/components/KeyboardScrollView';
import { Icon } from '@/components/Icon';
import { showToast } from '@/components/Toast';
import { Paper, fillImage } from '@/components/Paper';
import {
  AvatarBlock,
  Flash,
  PageBadge,
  PostPhoto,
  ReplyInput,
  ReplyList,
  TYPE_LABEL,
  TypeChip,
  VoteCard,
} from '@/components/PostParts';
import { FaceSticker } from '@/components/Sticker';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { imageSource } from '@/data/assets';
import { YouTubePlayer } from '@/components/YouTubePlayer';
import { youtubeId } from '@/data/links';
import { setPendingPick } from '@/data/reportPick';
import { useReports } from '@/data/reportStore';
import { penOfBook } from '@/data/clubStore';
import { useCircleOfBook, useMe, useStore } from '@/data/store';
import type { Post } from '@/data/types';
import { colors, radius } from '@/theme/tokens';

/** 댓글 보기: 댓글(1:2325) · 질문(1:3275) · 투표(1:3085~) · 링크(1:3302) */
export default function PostScreen() {
  // focus: 알림에서 들어올 때 강조할 대상 ('post' 또는 답글 id)
  const { postId, pickFor, focus } = useLocalSearchParams<{ postId: string; pickFor?: string; focus?: string }>();
  const { data, addReply, vote } = useStore();
  const me = useMe();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const post = data.posts.find((p) => p.id === postId);
  // 종료된 교환독서(아카이브룸)의 댓글은 읽기 전용
  const { reports } = useReports();
  const postCircle = useCircleOfBook(post?.bookId);
  const archived = !!post && !!reports[postCircle?.id ?? ''];

  if (!post) {
    return (
      <Paper>
        <TopBar />
        <Txt style={{ padding: 16 }}>게시물을 찾을 수 없어요.</Txt>
      </Paper>
    );
  }

  const replies = data.replies.filter((r) => r.postId === post.id);

  return (
    <Paper>
      <TopBar
        right={
          // 리포트 작성(베스트리더)에서 '댓글 보러가기'로 왔을 때: 체크를 누르면 이 댓글을 고르고 돌아간다 (리포트작성15)
          pickFor ? (
            <Pressable
              onPress={() => {
                setPendingPick(post.id);
                router.back();
              }}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="이 게시물 선택하기"
            >
              <Icon name="check" size={30} color={colors.black} />
            </Pressable>
          ) : undefined
        }
      />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <KeyboardScrollView ref={scrollRef} contentContainerStyle={styles.content}>
          <Flash on={focus === 'post'} style={{ marginHorizontal: -8, padding: 8 }}>
            {/* 페이지 배지는 제목 길이와 상관없이 항상 같은 자리에 오도록 종류 칩 옆에 둔다 */}
            <View style={styles.tagRow}>
              <TypeChip label={TYPE_LABEL[post.type]} />
              <PageBadge page={post.page} />
            </View>
            <View style={{ marginTop: 22 }}>
              <AvatarBlock memberId={post.authorId} date={post.createdAt} bookId={post.bookId} />
            </View>

            <View style={[styles.titleRow, post.type === 'comment' && post.emotion ? styles.titleRowFace : { marginTop: 28 }]}>
              {post.type === 'comment' && post.emotion && (
                <View style={styles.faceWrap}>
                  <FaceSticker color={penOfBook(post.authorId, post.bookId)} emotion={post.emotion} size={48} />
                </View>
              )}
              <Txt variant="title" style={styles.title}>
                {post.title}
              </Txt>
            </View>
          </Flash>

          <View style={styles.bodyStack}>
            {/* 본문 이미지(도서 속 문장) → 댓글 이미지 → 내용 (1:6541) */}
            {post.image && (
              <PostPhoto
                source={imageSource(post.image)}
                height={post.type === 'question' ? 143 : post.image.kind === 'uri' ? 143 : 85}
              />
            )}
            {post.commentImage && (
              <View style={{ gap: 16, marginTop: -8 }}>
                <View style={styles.imageDivider} />
                <PostPhoto source={imageSource(post.commentImage)} height={252} />
              </View>
            )}
            {post.type === 'link' && post.link && youtubeId(post.link.url) && <LinkCard post={post} />}
            {post.type === 'vote' && <VoteCard post={post} me={me} onVote={(o) => vote(post.id, o)} />}
            <Txt variant="small" style={{ fontSize: 16, lineHeight: 24 }}>
              {post.body}
            </Txt>
            {post.type === 'link' && post.link && (
              <Pressable onPress={() => Linking.openURL(post.link!.url)} style={styles.urlPill} accessibilityRole="link">
                <Icon name="attachment" size={18} color={colors.gray} />
                <Txt variant="small" color={colors.ink} numberOfLines={1} style={{ flexShrink: 1 }}>
                  {post.link.url}
                </Txt>
              </Pressable>
            )}
          </View>

          <View style={styles.divider} />
          <ReplyList
            replies={replies}
            post={post}
            focusId={focus}
            onFocusLayout={() => setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 150)}
          />
        </KeyboardScrollView>
        {!archived && (
          <ReplyInput
            // 입력창을 누르면 키보드가 올라온 뒤 맨 아래 답글이 키보드 바로 위에 오도록
            onFocus={() => {
              for (const ms of [120, 350, 650]) setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), ms);
            }}
            onSend={(text) => {
              addReply(post.id, text);
              showToast('답글 작성이 완료되었습니다.');
              setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
            }}
          />
        )}
      </KeyboardAvoidingView>
    </Paper>
  );
}

/** 링크 게시물의 영상: 미리보기를 누르면 링크로 나가지 않고 게시물 안에서 바로 재생된다 */
function LinkCard({ post }: { post: Post }) {
  const link = post.link!;
  const id = youtubeId(link.url);
  const [playing, setPlaying] = useState(false);
  if (playing && id) {
    return (
      <View style={styles.video}>
        <YouTubePlayer id={id} />
      </View>
    );
  }
  return (
    <Pressable
      onPress={() => (id ? setPlaying(true) : Linking.openURL(link.url))}
      style={styles.video}
      accessibilityRole="button"
      accessibilityLabel={`${link.title} 재생`}
    >
      {id && (
        <Image
          source={{ uri: `https://img.youtube.com/vi/${id}/hqdefault.jpg` }}
          style={[fillImage, { opacity: 0.55 }]}
          resizeMode="cover"
        />
      )}
      <Txt variant="headerBold" color="#fff" style={styles.videoTitle} numberOfLines={1}>
        {link.title}
      </Txt>
      <View style={styles.play}>
        <Icon name="play" size={40} color="#fff" />
      </View>
      <View style={styles.progress}>
        <View style={styles.progressFill} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingTop: 27, paddingBottom: 32 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  titleRowFace: { marginTop: 20, marginLeft: -4 },
  faceWrap: { marginTop: -7 },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  // 긴 제목도 답답하지 않게: 글자 간격을 풀고 줄 간격을 넉넉히, 한글은 단어 단위로 줄바꿈
  title: {
    flex: 1,
    fontSize: 21,
    lineHeight: 31,
    letterSpacing: 0,
    paddingTop: 2,
    ...(Platform.OS === 'web' ? ({ wordBreak: 'keep-all' } as object) : null),
  },
  bodyStack: { marginTop: 22, gap: 24 },
  divider: { height: 0.8, backgroundColor: colors.grayMid, marginHorizontal: -16, marginTop: 40, marginBottom: 20 },
  imageDivider: { alignSelf: 'center', width: 36, height: 1.5, borderRadius: 1, backgroundColor: colors.grayMid },
  urlPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    maxWidth: '100%',
    backgroundColor: colors.grayLight,
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  video: {
    height: 254,
    backgroundColor: '#1B1B22',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: -16,
  },
  videoTitle: { position: 'absolute', top: 24, left: 16, right: 16, textAlign: 'center' },
  play: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 4,
  },
  progress: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: 'rgba(255,255,255,0.3)' },
  progressFill: { width: '50%', height: 3, backgroundColor: '#E62117' },
  radius: { borderRadius: radius.photo },
});
