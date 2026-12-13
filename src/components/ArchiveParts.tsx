import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { penOfBook } from '@/data/clubStore';
import type { Emotion, Member, Post, PostType } from '@/data/types';
import { colors, fonts } from '@/theme/tokens';
import { Avatar } from './AuthParts';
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

/** 상위 카테고리 세그먼트: 연회색 트랙 위에 고른 칸만 남색 */
export function TypeTabs({ value, onChange, s }: { value: ArchiveTab; onChange: (t: ArchiveTab) => void; s: number }) {
  const h = 34 * s;
  return (
    <View style={[styles.tabs, { height: h, borderRadius: h / 2, padding: 3 * s }]} accessibilityRole="tablist">
      {ARCHIVE_TABS.map((t) => {
        const on = t.key === value;
        const ih = h - 6 * s;
        return (
          <Pressable
            key={t.key}
            onPress={() => onChange(t.key)}
            style={[styles.tab, { height: ih, borderRadius: ih / 2 }, on && { backgroundColor: colors.main }]}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
          >
            {/* 한글 글리프가 줄 상자 안에서 위로 치우쳐 보여 살짝 내려 가운데로 맞춘다 */}
            <Txt
              style={[styles.tabText, { lineHeight: ih, marginTop: 2 * s }, on ? styles.tabTextOn : null]}
              color={on ? colors.white2 : colors.gray}
            >
              {t.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

/** 멤버 필터(여러 명 선택): 오른쪽 위 빈 체크 원(고를 수 있다는 힌트) → 고르면 남색 체크. 안 고른 사람도 흐리게 하지 않는다 */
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
  const size = 44 * s;
  const badge = 18 * s;
  return (
    <View style={[styles.memberRow, { gap: 18 * s }]}>
      {members.map((m) => {
        const on = selected.includes(m.id);
        return (
          <Pressable
            key={m.id}
            onPress={() => onToggle(m.id)}
            style={{ alignItems: 'center' }}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${m.name} 게시물만 보기`}
          >
            <View style={{ width: size, height: size }}>
              {/* 프로필 사진 + 그 멤버의 펜 색 테두리 */}
              <Avatar id={m.id} size={size} border={2.5} color={m.color} />
              {/* 빈 체크 원 = 고를 수 있다는 힌트, 고르면 남색 + 체크 */}
              <View
                style={[
                  styles.badge,
                  { width: badge, height: badge, borderRadius: badge / 2 },
                  on ? styles.badgeOn : styles.badgeOff,
                ]}
              >
                {on && <Icon name="check" size={badge * 0.7} color={colors.white2} />}
              </View>
            </View>
            <Txt style={[styles.memberName, { marginTop: 6 * s }, on && { fontFamily: fonts.bold }]} color={colors.ink}>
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
  /** 여러 감정을 함께 고를 수 있다 */
  selected: readonly Emotion[];
  onToggle: (e: Emotion) => void;
  color: string;
  s: number;
}) {
  return (
    <View style={[styles.emotionRow, { gap: 10.5 * s }]}>
      {EMOTIONS.map((e) => {
        const on = selected.includes(e.key);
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
 * 댓글 카드: 흰 카드 + 왼쪽 얇은 멤버 색 띠, 위에 페이지·종류, 가운데 제목, 아래 답글 수, 오른쪽 스티커
 * selected: 리포트 베스트리더 댓글 고르기에서 누른 카드(남색), checked: 고른 댓글
 */
export function ArchiveCard({
  post,
  replyCount,
  onPress,
  s,
  selected = false,
  checked = false,
  onOpen,
}: {
  post: Post;
  replyCount: number;
  onPress: () => void;
  s: number;
  selected?: boolean;
  checked?: boolean;
  /** 주면 오른쪽 끝에 > 버튼: 누르면 게시물로 이동 (카드 자체는 onPress) */
  onOpen?: () => void;
}) {
  const hasImage = !!post.commentImage;
  const pen = penOfBook(post.authorId, post.bookId);
  const fg = selected ? colors.white2 : colors.black;
  const sub = selected ? 'rgba(251,250,250,0.75)' : colors.gray;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [pressed && { opacity: 0.85 }]}
      accessibilityRole="button"
      accessibilityState={{ selected: selected || checked }}
      accessibilityLabel={`${post.page}쪽 ${TYPE_LABEL[post.type]} ${post.title}, 답글 ${replyCount}개${checked ? ', 선택됨' : ''}`}
    >
      <View style={[styles.card, { minHeight: 86 * s }, selected && { backgroundColor: colors.main, borderColor: colors.main }]}>
        <View style={[styles.cardBar, { width: 5 * s, backgroundColor: pen }]} />
        <View style={[styles.cardBody, { paddingLeft: 5 * s + 16, paddingVertical: 14 * s }]}>
          <View style={styles.metaRow}>
            <Txt variant="captionBold" color={selected ? colors.white2 : colors.ink}>
              P.{post.page}
            </Txt>
            <View style={[styles.metaDot, { backgroundColor: sub }]} />
            <Txt variant="caption" color={sub}>
              {TYPE_LABEL[post.type]}
            </Txt>
          </View>
          <View style={[styles.titleRow, { marginTop: 6 * s }]}>
            <Txt variant="bodyBold" color={fg} numberOfLines={1} style={styles.titleText}>
              {post.title}
            </Txt>
            {hasImage && (
              <View style={{ marginLeft: 6 }}>
                <ImageMark color={sub} />
              </View>
            )}
          </View>
          <Txt variant="caption" color={sub} style={{ marginTop: 4 * s }}>
            답글 {replyCount}
          </Txt>
        </View>
        <View style={[styles.cardSticker, { width: 48 * s, marginRight: 16 * s }]} pointerEvents="none">
          <PostSticker color={pen} type={post.type} emotion={post.emotion} size={46 * s} />
        </View>
        {onOpen && (
          <Pressable
            onPress={onOpen}
            hitSlop={8}
            style={{ alignSelf: 'stretch', justifyContent: 'center', paddingRight: 12 * s, paddingLeft: 2 }}
            accessibilityRole="button"
            accessibilityLabel={`${post.title} 게시물 보러가기`}
          >
            <Icon name="chevron-right" size={20} color={selected ? colors.white2 : colors.gray} />
          </Pressable>
        )}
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
  tabs: { flexDirection: 'row', backgroundColor: colors.grayLight },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontFamily: fonts.medium, fontSize: 14 },
  tabTextOn: { fontFamily: fonts.bold },
  memberRow: { flexDirection: 'row', alignItems: 'flex-start' },
  badge: {
    position: 'absolute',
    top: -2,
    right: -4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeOff: { backgroundColor: colors.white2, borderWidth: 1.5, borderColor: colors.grayMid },
  badgeOn: { backgroundColor: colors.main, borderWidth: 1.5, borderColor: colors.white2 },
  memberName: { fontFamily: fonts.medium, fontSize: 12 },
  emotionRow: { flexDirection: 'row', justifyContent: 'center' },
  emotionCell: { alignItems: 'center', borderRadius: 4.3 },
  emotionOn: { backgroundColor: colors.grayMid },
  emotionText: { fontFamily: fonts.medium, fontSize: 9, lineHeight: 13, textAlign: 'center' },
  sortRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  sortText: { fontSize: 14 },
  sortOn: { fontFamily: fonts.bold },
  sortOff: { fontFamily: fonts.light, opacity: 0.7 },
  sortBar: { width: 1, height: 12, backgroundColor: colors.grayMid },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: colors.white2,
    borderWidth: 1,
    borderColor: colors.grayLight,
    overflow: 'hidden',
  },
  cardBody: { flex: 1, paddingRight: 12 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaDot: { width: 3, height: 3, borderRadius: 1.5 },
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
  cardSticker: { alignItems: 'center', justifyContent: 'center' },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  titleText: { lineHeight: 22, flexShrink: 1 },
});
