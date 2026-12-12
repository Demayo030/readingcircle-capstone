import { useState } from 'react';

import { useLatest } from '@/hooks/useLatest';
import { Image, ImageBackground, PanResponder, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { bookCover, images } from '@/data/assets';
import { memberById } from '@/data/seed';
import { penOfBook } from '@/data/clubStore';
import type { Book, Emotion, MemberId, Post, PostType, StickerPlacement } from '@/data/types';
import { colors, fonts, shadow } from '@/theme/tokens';
import { PostSticker } from './Sticker';

interface DraftSticker {
  type: PostType;
  emotion?: Emotion;
  authorId: MemberId;
  /** 이 서클에서의 펜 색 */
  color?: string;
  placement: StickerPlacement;
  onMove: (p: StickerPlacement) => void;
}

interface Props {
  book: Book;
  /** 'cover'면 책 표지를 보여준다 */
  variant?: 'cover' | 'page';
  /** 0 이하이면 쪽수 표시를 숨긴다(댓글이 없는 빈 페이지) */
  page: number;
  posts: Post[];
  width: number;
  height: number;
  scale: number;
  onPressPost?: (post: Post) => void;
  /** 배치 단계에서 끌어서 옮기는 새 스티커 */
  draft?: DraftSticker;
  dimmed?: boolean;
  /** 표지를 눌렀을 때 */
  onPressCover?: () => void;
  /** 빈 페이지 가운데 안내 문구 */
  emptyHint?: string;
}

const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, "Times New Roman", serif' });

/** 도서별 게시판의 '책 바탕'(1:2190). 1페이지는 표지, 그 외에는 줄 노트 + 댓글 스티커. */
export function BookPage({
  book,
  variant = 'page',
  page,
  posts,
  width,
  height,
  scale,
  onPressPost,
  draft,
  dimmed,
  onPressCover,
  emptyHint,
}: Props) {
  const radiusR = 39 * scale;
  const stickerSize = 65 * scale;

  if (variant === 'cover') {
    const coverH = Math.min(height * 0.72, width * 0.66 * 1.65);
    const coverW = coverH / 1.65;
    return (
      <View style={[{ width, height }, styles.coverWrap]}>
        <Pressable
          onPress={onPressCover}
          disabled={!onPressCover}
          accessibilityRole="button"
          accessibilityLabel={`${book.title} 표지, 눌러서 게시물 보기`}
          style={[shadow.cover, { borderTopRightRadius: 30 * scale, borderBottomRightRadius: 30 * scale }]}
        >
          <Image
            source={bookCover(book)}
            style={{ width: coverW, height: coverH, borderTopRightRadius: 30 * scale, borderBottomRightRadius: 30 * scale }}
            resizeMode="cover"
          />
        </Pressable>
      </View>
    );
  }

  const lineGap = 32.5 * scale;
  const lineCount = Math.floor((height - 50 * scale) / lineGap);

  return (
    <View style={[{ width, height, borderTopRightRadius: radiusR, borderBottomRightRadius: radiusR }, styles.page]}>
      <ImageBackground source={images.page} resizeMode="cover" style={StyleSheet.absoluteFill} imageStyle={{ opacity: 0.85 }} />
      {Array.from({ length: lineCount }, (_, i) => (
        <View key={i} style={[styles.line, { top: 50 * scale + i * lineGap, left: 28 * scale, right: 38 * scale }]} />
      ))}
      {page > 0 && (
        <Text allowFontScaling={false} style={[styles.pageNo, { top: 16 * scale, right: 30 * scale, fontFamily: serif }]}>
          P. {page}
        </Text>
      )}
      {emptyHint && (
        <View style={styles.emptyWrap} pointerEvents="none">
          <Text allowFontScaling={false} style={styles.emptyText}>
            {emptyHint}
          </Text>
        </View>
      )}

      {posts.map((post) => {
        const m = memberById(post.authorId);
        return (
          <Pressable
            key={post.id}
            onPress={() => onPressPost?.(post)}
            disabled={!onPressPost}
            accessibilityRole="button"
            accessibilityLabel={`${m.name}의 게시물: ${post.title}`}
            style={[
              styles.sticker,
              {
                left: post.sticker.x * width - stickerSize / 2,
                top: post.sticker.y * height - stickerSize / 2,
                transform: [{ rotate: `${post.sticker.rotate}deg` }],
              },
            ]}
          >
            <PostSticker
              color={penOfBook(post.authorId, post.bookId)}
              type={post.type}
              emotion={post.emotion}
              size={stickerSize}
            />
          </Pressable>
        );
      })}

      {dimmed && <View style={[StyleSheet.absoluteFill, styles.dim]} pointerEvents="none" />}

      {draft && <DraggableSticker draft={draft} width={width} height={height} size={stickerSize} />}
    </View>
  );
}

type Corner = 'tl' | 'tr' | 'bl' | 'br';

/**
 * 배치 단계의 새 스티커.
 * - 가운데를 끌면 이동
 * - 흰 네모의 꼭짓점을 잡고 돌리면 손가락을 따라 회전 (수평 근처에서는 0°로 붙음)
 */
function DraggableSticker({ draft, width, height, size }: { draft: DraftSticker; width: number; height: number; size: number }) {
  const box = size + 14;
  const latest = useLatest({ draft, width, height, size, box });

  const [movePan] = useState(() => {
    let start = draft.placement;
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        start = latest.current.draft.placement;
      },
      onPanResponderMove: (_, g) => {
        const { width: w, height: h, size: sz, draft: d } = latest.current;
        const half = sz / 2;
        const x = Math.min(1 - half / w, Math.max(half / w, start.x + g.dx / w));
        const y = Math.min(1 - half / h, Math.max(half / h, start.y + g.dy / h));
        d.onMove({ ...start, x, y });
      },
    });
  });

  const [rotatePans] = useState(() => {
    const make = (corner: Corner) => {
      let center = { x: 0, y: 0 };
      let startAngle = 0;
      let startRotate = 0;
      return PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (_, g) => {
          const { draft: d, box: b } = latest.current;
          startRotate = d.placement.rotate;
          // 꼭짓점의 (회전 전) 위치를 현재 각도만큼 돌려서 화면상의 중심점을 구한다
          const local = { x: (corner[1] === 'l' ? -1 : 1) * (b / 2), y: (corner[0] === 't' ? -1 : 1) * (b / 2) };
          const r = (startRotate * Math.PI) / 180;
          const off = { x: local.x * Math.cos(r) - local.y * Math.sin(r), y: local.x * Math.sin(r) + local.y * Math.cos(r) };
          center = { x: g.x0 - off.x, y: g.y0 - off.y };
          startAngle = Math.atan2(g.y0 - center.y, g.x0 - center.x);
        },
        onPanResponderMove: (_, g) => {
          const angle = Math.atan2(g.moveY - center.y, g.moveX - center.x);
          let deg = startRotate + ((angle - startAngle) * 180) / Math.PI;
          deg = ((((deg + 180) % 360) + 360) % 360) - 180;
          if (Math.abs(deg) < 4) deg = 0;
          const d = latest.current.draft;
          d.onMove({ ...d.placement, rotate: Math.round(deg) });
        },
      });
    };
    return { tl: make('tl'), tr: make('tr'), bl: make('bl'), br: make('br') };
  });

  const m = memberById(draft.authorId);
  const p = draft.placement;
  const web = Platform.OS === 'web';
  return (
    <View
      {...movePan.panHandlers}
      style={[
        styles.selection,
        {
          width: box,
          height: box,
          left: p.x * width - box / 2,
          top: p.y * height - box / 2,
          transform: [{ rotate: `${p.rotate}deg` }],
        },
        web && ({ cursor: 'grab', touchAction: 'none' } as object),
      ]}
    >
      <PostSticker color={draft.color ?? m.color} type={draft.type} emotion={draft.emotion} size={size} />
      {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
        <View
          key={c}
          {...rotatePans[c].panHandlers}
          accessibilityLabel="회전 손잡이"
          style={[
            styles.handleTouch,
            c[0] === 't' ? { top: -15 } : { bottom: -15 },
            c[1] === 'l' ? { left: -15 } : { right: -15 },
            web && ({ cursor: 'alias', touchAction: 'none' } as object),
          ]}
        >
          <View style={styles.handle} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  coverWrap: { alignItems: 'center', justifyContent: 'center' },
  page: { backgroundColor: '#FFFFFE', overflow: 'hidden' },
  line: { position: 'absolute', height: 1.5, backgroundColor: colors.pageLine },
  pageNo: { position: 'absolute', fontSize: 16, letterSpacing: 0.96, color: colors.ink, opacity: 0.7 },
  sticker: { position: 'absolute' },
  emptyWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 40,
  },
  emptyText: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 26, color: colors.ink, opacity: 0.7, textAlign: 'center' },
  dim: { backgroundColor: 'rgba(0,0,0,0.45)' },
  selection: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  handleTouch: { position: 'absolute', width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  handle: { width: 8, height: 8, backgroundColor: '#FFFFFF' },
});
