import { useState } from 'react';

import { useLatest } from '@/hooks/useLatest';
import { Image, ImageBackground, PanResponder, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { coverImages, images } from '@/data/assets';
import { memberById } from '@/data/seed';
import type { Book, Emotion, MemberId, Post, PostType, StickerPlacement } from '@/data/types';
import { colors, shadow } from '@/theme/tokens';
import { PostSticker } from './Sticker';

interface DraftSticker {
  type: PostType;
  emotion?: Emotion;
  authorId: MemberId;
  placement: StickerPlacement;
  onMove: (p: StickerPlacement) => void;
}

interface Props {
  book: Book;
  page: number;
  posts: Post[];
  width: number;
  height: number;
  scale: number;
  onPressPost?: (post: Post) => void;
  /** 배치 단계에서 끌어서 옮기는 새 스티커 */
  draft?: DraftSticker;
  dimmed?: boolean;
}

const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, "Times New Roman", serif' });

/** 도서별 게시판의 '책 바탕'(1:2190). 1페이지는 표지, 그 외에는 줄 노트 + 게시물 스티커. */
export function BookPage({ book, page, posts, width, height, scale, onPressPost, draft, dimmed }: Props) {
  const radiusR = 39 * scale;
  const stickerSize = 65 * scale;

  if (page <= 1 && !draft) {
    const coverH = Math.min(height * 0.72, width * 0.66 * 1.65);
    const coverW = coverH / 1.65;
    return (
      <View style={[{ width, height }, styles.coverWrap]}>
        <View style={[shadow.cover, { borderTopRightRadius: 30 * scale, borderBottomRightRadius: 30 * scale }]}>
          <Image
            source={coverImages[book.cover]}
            style={{ width: coverW, height: coverH, borderTopRightRadius: 30 * scale, borderBottomRightRadius: 30 * scale }}
            resizeMode="cover"
          />
        </View>
      </View>
    );
  }

  const lineGap = 32.5 * scale;
  const lineCount = Math.floor((height - 50 * scale) / lineGap);

  return (
    <View style={[{ width, height, borderTopRightRadius: radiusR, borderBottomRightRadius: radiusR }, styles.page]}>
      <ImageBackground source={images.page} resizeMode="cover" style={StyleSheet.absoluteFill} imageStyle={{ opacity: 0.85 }} />
      {Array.from({ length: lineCount }, (_, i) => (
        <View
          key={i}
          style={[styles.line, { top: 50 * scale + i * lineGap, left: 28 * scale, right: 38 * scale }]}
        />
      ))}
      <Text style={[styles.pageNo, { top: 16 * scale, right: 30 * scale, fontFamily: serif }]}>P. {page}</Text>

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
            <PostSticker color={m.color} type={post.type} emotion={post.emotion} size={stickerSize} />
          </Pressable>
        );
      })}

      {dimmed && <View style={[StyleSheet.absoluteFill, styles.dim]} pointerEvents="none" />}

      {draft && <DraggableSticker draft={draft} width={width} height={height} size={stickerSize} />}
    </View>
  );
}

function DraggableSticker({ draft, width, height, size }: { draft: DraftSticker; width: number; height: number; size: number }) {
  const latest = useLatest({ draft, width, height, size });

  const [pan] = useState(() => {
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

  const m = memberById(draft.authorId);
  const box = size + 14;
  const p = draft.placement;
  return (
    <View
      {...pan.panHandlers}
      style={[
        styles.selection,
        { width: box, height: box, left: p.x * width - box / 2, top: p.y * height - box / 2 },
        Platform.OS === 'web' && ({ cursor: 'grab', touchAction: 'none' } as object),
      ]}
    >
      <View style={{ transform: [{ rotate: `${p.rotate}deg` }] }}>
        <PostSticker color={m.color} type={draft.type} emotion={draft.emotion} size={size} />
      </View>
      {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
        <View
          key={c}
          style={[
            styles.handle,
            c[0] === 't' ? { top: -4 } : { bottom: -4 },
            c[1] === 'l' ? { left: -4 } : { right: -4 },
          ]}
        />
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
  dim: { backgroundColor: 'rgba(0,0,0,0.45)' },
  selection: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  handle: { position: 'absolute', width: 7, height: 7, backgroundColor: '#FFFFFF' },
});
