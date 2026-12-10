import { useState } from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';

import { imageSource } from '@/data/assets';
import { memberById } from '@/data/seed';
import type { Book, MemberId, Post } from '@/data/types';
import { colors, fonts } from '@/theme/tokens';
import { Stars } from './ReportParts';
import { Txt, TxtInput } from './Txt';

/** 코멘트 최대 글자 수 (공백 포함) */
export const TICKET_COMMENT_MAX = 90;

/** 빨간 계열 색인지 (티켓 바탕이 빨가면 필수 * 를 흰색으로 바꿔 보이게 한다) */
function isReddish(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max - min < 0.15 || max !== r) return false;
  const hue = (((g - b) / (max - min)) * 60 + 360) % 360;
  return hue < 30 || hue > 330;
}

/**
 * 베스트리더 평점 티켓 (리포트작성18~19, 1:7743)
 * 베스트리더의 멤버 색 바탕, 양옆이 톱니처럼 파인 티켓 모양.
 */
export function ReportTicket({
  to,
  from,
  book,
  post,
  rating,
  onRating,
  comment,
  onComment,
  s,
  notchColor = colors.paper,
}: {
  to: MemberId;
  from: MemberId;
  book: Book;
  post: Post;
  rating: number;
  /** 없으면 읽기 전용 (리포트 확인의 베스트리더 티켓) */
  onRating?: (v: number) => void;
  comment: string;
  onComment?: (t: string) => void;
  s: number;
  /** 톱니 구멍 색 = 티켓 뒤 배경색 */
  notchColor?: string;
}) {
  // 글자가 잘리지 않도록 Figma(약 312폭)보다 크게, 높이는 내용에 맞춘다
  const W = 340 * s;
  const [H, setH] = useState(540 * s);
  const notch = 16 * s;
  const notchCount = Math.floor(H / (notch * 1.9));
  const photos = [post.image, post.commentImage].filter(Boolean);
  const inner = colors.white2;
  const bg = memberById(to).color;
  const requiredColor = isReddish(bg) ? colors.white2 : colors.required;

  return (
    <View style={{ width: W, minHeight: H, alignSelf: 'center' }}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: bg, borderRadius: 6 }]} />
      {/* 양옆 톱니 */}
      {Array.from({ length: notchCount }, (_, i) => {
        const top = (H - notchCount * notch * 1.9) / 2 + i * notch * 1.9 + notch * 0.45;
        return [-notch / 2, W - notch / 2].map((left) => (
          <View
            key={`${i}-${left}`}
            style={[
              styles.notch,
              { width: notch, height: notch, borderRadius: notch / 2, top, left, backgroundColor: notchColor },
            ]}
          />
        ));
      })}

      <View
        style={{ paddingHorizontal: 22 * s, paddingTop: 26 * s, paddingBottom: 24 * s }}
        onLayout={(e) => setH(Math.max(e.nativeEvent.layout.height, 300 * s))}
      >
        <Txt style={styles.to} color={inner}>
          to.{' '}
          <Txt style={styles.toName} color={inner}>
            {memberById(to).name}
          </Txt>
        </Txt>

        <View style={[styles.box, { marginTop: 10 * s }]}>
          {/* Book */}
          <View style={[styles.cell, { alignItems: 'center', paddingBottom: 18 * s }]}>
            <Txt style={[styles.small, { alignSelf: 'flex-start' }]} color={inner}>
              Book
            </Txt>
            <Txt style={styles.bookTitle} color={inner}>
              {book.title}
            </Txt>
            <Txt style={styles.tiny} color={inner}>
              {book.author}
            </Txt>
          </View>

          {/* Title / Content */}
          <View style={[styles.cell, styles.border, { flexDirection: 'row', gap: 10 }]}>
            <View style={{ flex: 1, gap: 6 }}>
              <View style={styles.kv}>
                <Txt style={[styles.small, styles.key]} color={inner}>
                  Title
                </Txt>
                <Txt style={[styles.small, { flex: 1 }]} color={inner} numberOfLines={2}>
                  {post.title}
                </Txt>
              </View>
              <View style={styles.kv}>
                <Txt style={[styles.small, styles.key]} color={inner}>
                  Content
                </Txt>
                <Txt style={[styles.small, { flex: 1 }]} color={inner} numberOfLines={4}>
                  {post.body}
                </Txt>
              </View>
            </View>
            {photos[0] && (
              <View style={{ alignSelf: 'flex-end' }}>
                <Image source={imageSource(photos[0])} style={{ width: 40 * s, height: 40 * s, borderRadius: 3 }} />
                {photos.length > 1 && (
                  <View style={styles.more}>
                    <Txt style={styles.tiny} color={inner}>
                      {photos.length}+
                    </Txt>
                  </View>
                )}
              </View>
            )}
          </View>

          {/* Rating */}
          <View style={[styles.cell, styles.border, { flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
            <Txt style={styles.small} color={inner}>
              Rating
            </Txt>
            <Stars
              value={rating}
              onChange={onRating}
              size={30 * s}
              gap={4 * s}
              color={inner}
              emptyColor="rgba(251,250,250,0.3)"
            />
            <Txt style={[styles.small, { marginLeft: 'auto' }]} color={inner}>
              ({rating || '-'}/5)
            </Txt>
          </View>

          {/* Comment */}
          <View style={[styles.cell, styles.border, { minHeight: 130 * s }]}>
            <Txt style={styles.small} color={inner}>
              Comment
            </Txt>
            {onComment ? (
              <View>
                <TxtInput
                  value={comment}
                  onChangeText={(t) => onComment(t.slice(0, TICKET_COMMENT_MAX))}
                  maxLength={TICKET_COMMENT_MAX}
                  multiline
                  accessibilityLabel="댓글에 대한 의견"
                  style={[styles.input, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
                />
                {!comment && (
                  <Txt pointerEvents="none" style={[styles.input, styles.hintOver]} color="rgba(251,250,250,0.55)">
                    댓글에 대한 의견을 남겨주세요.
                    <Text style={{ color: requiredColor, fontFamily: fonts.bold }}> *</Text>
                  </Txt>
                )}
                <Txt style={[styles.tiny, { alignSelf: 'flex-end', marginTop: 4 }]} color="rgba(251,250,250,0.75)">
                  {`${comment.length}/${TICKET_COMMENT_MAX}`}
                </Txt>
              </View>
            ) : (
              <Txt style={styles.input} color={inner}>
                {comment}
              </Txt>
            )}
          </View>
        </View>

        <Txt style={[styles.to, { marginTop: 12 * s }]} color={inner}>
          from.{' '}
          <Txt style={styles.toName} color={inner}>
            {memberById(from).name}
          </Txt>
        </Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hintOver: { position: 'absolute', left: 0, top: 0, right: 0 },
  notch: { position: 'absolute', backgroundColor: colors.paper },
  to: { fontFamily: fonts.medium, fontSize: 16 },
  toName: { fontFamily: fonts.bold, fontSize: 16 },
  box: { borderWidth: 1, borderColor: 'rgba(251,250,250,0.8)' },
  cell: { paddingHorizontal: 12, paddingVertical: 11 },
  border: { borderTopWidth: 1, borderTopColor: 'rgba(251,250,250,0.8)' },
  small: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 19 },
  tiny: { fontFamily: fonts.medium, fontSize: 11 },
  key: { width: 58 },
  kv: { flexDirection: 'row' },
  bookTitle: { fontFamily: fonts.bold, fontSize: 26, marginTop: 4 },
  more: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    paddingHorizontal: 3,
    borderRadius: 3,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  input: {
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: colors.white2,
    marginTop: 8,
    minHeight: 80,
    textAlignVertical: 'top',
    padding: 0,
  },
});
