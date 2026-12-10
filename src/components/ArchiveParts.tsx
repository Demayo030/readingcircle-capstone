import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { penOfBook } from '@/data/clubStore';
import type { Emotion, Member, Post, PostType } from '@/data/types';
import { colors, fonts, radius } from '@/theme/tokens';
import { Icon } from './Icon';
import { TYPE_LABEL } from './PostParts';
import { EMOTIONS, FaceSticker, PostSticker } from './Sticker';
import { Txt } from './Txt';

/**
 * 아카이빙(게시판 플로우 3) 화면 조각들.
 * Figma: 1:7987 도서별 게시판_혼모노_필터 / 1:8125 필터_댓글_화나요
 */

export type ArchiveTab = 'all' | PostType;

export const ARCHIVE_TABS: { key: ArchiveTab; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'comment', label: TYPE_LABEL.comment },
  { key: 'question', label: TYPE_LABEL.question },
  { key: 'vote', label: TYPE_LABEL.vote },
  { key: 'link', label: TYPE_LABEL.link },
];

/** 상위 카테고리 세그먼트 (1:8128): 341 × 26.8, 칸 68.2 */
export function TypeTabs({ value, onChange, s }: { value: ArchiveTab; onChange: (t: ArchiveTab) => void; s: number }) {
  const h = 26.8 * s;
  return (
    <View style={[styles.tabs, { width: 341 * s, height: h, borderRadius: h / 2 }]} accessibilityRole="tablist">
      {ARCHIVE_TABS.map((t) => {
        const on = t.key === value;
        return (
          <Pressable
            key={t.key}
            onPress={() => onChange(t.key)}
            style={[styles.tab, { height: h, borderRadius: h / 2 }, on && { backgroundColor: colors.main }]}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
          >
            {/* 한글 글리프가 줄 상자 안에서 위로 치우쳐 보여 살짝 내려 가운데로 맞춘다 */}
            <Txt style={[styles.tabText, { opacity: on ? 1 : 0.7, lineHeight: h, marginTop: 2.5 * s }]} color={colors.white2}>
              {t.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

/** 멤버 아바타 + 오른쪽 위 선택 표시 (103:14474) */
export function MemberFilter({
  members,
  selected,
  onToggle,
  s,
}: {
  members: Member[];
  selected: readonly string[];
  onToggle: (id: Member['id']) => void;
  s: number;
}) {
  const size = 53.8 * s;
  const badge = 20.6 * s;
  return (
    <View style={[styles.memberRow, { gap: 13.5 * s }]}>
      {members.map((m) => {
        const on = selected.includes(m.id);
        return (
          <Pressable
            key={m.id}
            onPress={() => onToggle(m.id)}
            style={{ width: size + badge * 0.25, alignItems: 'center' }}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${m.name} 댓글만 보기`}
          >
            <View style={{ width: size, height: size }}>
              <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: m.color }} />
              <View
                style={[
                  styles.badge,
                  { width: badge, height: badge, borderRadius: badge / 2, left: 38.8 * s },
                  on && { backgroundColor: colors.main },
                ]}
              >
                {on && <Icon name="check" size={badge * 0.75} color={colors.white2} />}
              </View>
            </View>
            <Txt style={[styles.memberName, { marginTop: 4.8 * s }]} color={colors.black}>
              {m.name}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

/** 감정별 모아보기 (1:8147): 60.5 × 89 칸, 선택 시 중간회색 배경 */
export function EmotionFilter({
  counts,
  selected,
  onToggle,
  color,
  s,
}: {
  counts: Record<Emotion, number>;
  selected: Emotion | null;
  onToggle: (e: Emotion) => void;
  color: string;
  s: number;
}) {
  return (
    <View style={[styles.emotionRow, { gap: 10.5 * s }]}>
      {EMOTIONS.map((e) => {
        const on = selected === e.key;
        return (
          <Pressable
            key={e.key}
            onPress={() => onToggle(e.key)}
            style={[styles.emotionCell, { width: 60.5 * s, height: 89 * s, paddingTop: 2 * s }, on && styles.emotionOn]}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${e.label} ${counts[e.key]}개`}
          >
            <FaceSticker color={color} emotion={e.key} size={56 * s} />
            <Txt style={[styles.emotionText, { marginTop: 4 * s }, on && { fontFamily: fonts.bold }]} color={colors.black}>
              {e.label}
            </Txt>
            <Txt style={[styles.emotionText, on && { fontFamily: fonts.bold }]} color={colors.black}>
              {counts[e.key]}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export type SortKey = 'page' | 'latest';

/** 페이지순 | 최신순 (1:8397) */
export function SortToggle({ value, onChange }: { value: SortKey; onChange: (v: SortKey) => void }) {
  const item = (key: SortKey, label: string) => {
    const on = value === key;
    return (
      <Pressable onPress={() => onChange(key)} hitSlop={8} accessibilityRole="button" accessibilityState={{ selected: on }}>
        <Txt style={[styles.sortText, on ? styles.sortOn : styles.sortOff]} color={colors.ink}>
          {label}
        </Txt>
      </Pressable>
    );
  };
  return (
    <View style={styles.sortRow}>
      {item('page', '페이지순')}
      <View style={styles.sortBar} />
      {item('latest', '최신순')}
    </View>
  );
}

/**
 * 댓글 카드 (1:8236): 398 × 100, 왼쪽 멤버 색 띠, 오른쪽 아래 반쯤 잘린 스티커
 * selected: 리포트 베스트리더 댓글 고르기에서 누른 카드(남색, 6:9453), checked: 고른 댓글(6:9738)
 */
export function ArchiveCard({
  post,
  replyCount,
  onPress,
  s,
  selected = false,
  checked = false,
}: {
  post: Post;
  replyCount: number;
  onPress: () => void;
  s: number;
  selected?: boolean;
  checked?: boolean;
}) {
  const hasImage = !!post.commentImage;
  const fg = selected ? colors.white2 : colors.black;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [{ height: 100 * s }, pressed && { opacity: 0.85 }]}
      accessibilityRole="button"
      accessibilityState={{ selected: selected || checked }}
      accessibilityLabel={`${post.page}쪽 ${TYPE_LABEL[post.type]} ${post.title}, 답글 ${replyCount}개${checked ? ', 선택됨' : ''}`}
    >
      <View style={[styles.card, selected && { backgroundColor: colors.main }]}>
        <View style={[styles.cardBar, { width: 11 * s, backgroundColor: penOfBook(post.authorId, post.bookId) }]} />
        <View style={[styles.cardSticker, { left: 328 * s, top: 39 * s }]} pointerEvents="none">
          <PostSticker color={penOfBook(post.authorId, post.bookId)} type={post.type} emotion={post.emotion} size={85 * s} />
        </View>
        <View style={[styles.chips, { left: 28 * s, top: 21 * s }]}>
          <View style={[styles.chip, { backgroundColor: colors.white2 }]}>
            <Txt style={styles.chipText} color={colors.black}>
              P.{post.page}
            </Txt>
          </View>
          <View style={[styles.chip, { backgroundColor: selected ? 'rgba(251,250,250,0.75)' : colors.grayMid }]}>
            <Txt style={styles.chipText} color={colors.black}>
              {TYPE_LABEL[post.type]}
            </Txt>
          </View>
        </View>
        <View style={[styles.titleRow, { left: 28 * s, top: 54 * s }]}>
          <Txt
            variant="bodyBold"
            color={fg}
            numberOfLines={1}
            style={[styles.titleText, { maxWidth: 292 * s - (hasImage ? 62 : 40) }]}
          >
            {post.title}
          </Txt>
          <Txt variant="body" color={fg} style={styles.count}>
            {` (${replyCount})`}
          </Txt>
          {hasImage && (
            <View style={{ marginLeft: 6 }}>
              <ImageMark color={selected ? colors.white2 : colors.gray} />
            </View>
          )}
        </View>
      </View>
      {checked && (
        <View style={styles.checkBadge}>
          <Icon name="check" size={16} color={colors.black} />
        </View>
      )}
    </Pressable>
  );
}

/** 제목 옆 사진 표시 (Simple Design System "Image" 아이콘) */
function ImageMark({ color = colors.gray }: { color?: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 16 16">
      <Path
        d="M2.5 2.5h11v11h-11zM2.5 11l3-3 2.5 2.5 2-2 3.5 3.5M10.3 5.7h.01"
        fill="none"
        stroke={color}
        strokeWidth={1.3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  tabs: { alignSelf: 'center', flexDirection: 'row', backgroundColor: 'rgba(102,102,102,0.27)' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontFamily: fonts.bold, fontSize: 13.8 },
  memberRow: { flexDirection: 'row', alignItems: 'flex-start' },
  badge: {
    position: 'absolute',
    top: 0,
    backgroundColor: colors.gray,
    borderWidth: 1.2,
    borderColor: colors.white2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberName: { fontFamily: fonts.medium, fontSize: 11 },
  emotionRow: { flexDirection: 'row', justifyContent: 'center' },
  emotionCell: { alignItems: 'center', borderRadius: 4.3 },
  emotionOn: { backgroundColor: colors.grayMid },
  emotionText: { fontFamily: fonts.medium, fontSize: 9, lineHeight: 13, textAlign: 'center' },
  sortRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  sortText: { fontSize: 16 },
  sortOn: { fontFamily: fonts.bold },
  sortOff: { fontFamily: fonts.light, opacity: 0.7 },
  sortBar: { width: 1, height: 15, backgroundColor: colors.ink },
  card: { flex: 1, borderRadius: 9, backgroundColor: colors.grayLight, overflow: 'hidden' },
  checkBadge: {
    position: 'absolute',
    top: -7,
    right: -5,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.white2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.grayMid,
  },
  cardBar: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  cardSticker: { position: 'absolute', opacity: 0.5 },
  chips: { position: 'absolute', flexDirection: 'row', gap: 5 },
  chip: {
    height: 22,
    minWidth: 48,
    paddingHorizontal: 10,
    borderRadius: radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { fontFamily: fonts.medium, fontSize: 10 },
  titleRow: { position: 'absolute', flexDirection: 'row', alignItems: 'center' },
  titleText: { lineHeight: 22 },
  count: { fontFamily: fonts.light, lineHeight: 22 },
});
