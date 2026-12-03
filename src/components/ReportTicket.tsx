import { Image, Platform, StyleSheet, TextInput, View } from 'react-native';

import { imageSource } from '@/data/assets';
import { memberById } from '@/data/seed';
import type { Book, MemberId, Post } from '@/data/types';
import { colors, fonts } from '@/theme/tokens';
import { Stars } from './ReportParts';
import { Txt } from './Txt';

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
  const W = 264 * s;
  const H = 496 * s;
  const notch = 14 * s;
  const notchCount = Math.floor(H / (notch * 1.9));
  const photos = [post.image, post.commentImage].filter(Boolean);
  const inner = colors.white2;

  return (
    <View style={{ width: W, height: H, alignSelf: 'center' }}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: memberById(to).color, borderRadius: 6 }]} />
      {/* 양옆 톱니 */}
      {Array.from({ length: notchCount }, (_, i) => {
        const top = (H - notchCount * notch * 1.9) / 2 + i * notch * 1.9 + notch * 0.45;
        return [-notch / 2, W - notch / 2].map((left) => (
          <View
            key={`${i}-${left}`}
            style={[styles.notch, { width: notch, height: notch, borderRadius: notch / 2, top, left, backgroundColor: notchColor }]}
          />
        ));
      })}

      <View style={{ paddingHorizontal: 17 * s, paddingTop: 22 * s }}>
        <Txt style={styles.to} color={inner}>
          to. <Txt style={styles.toName} color={inner}>{memberById(to).name}</Txt>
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
          <View style={[styles.cell, styles.border, { flexDirection: 'row', gap: 8, minHeight: 92 * s }]}>
            <View style={{ flex: 1, gap: 6 }}>
              <View style={styles.kv}>
                <Txt style={[styles.small, styles.key]} color={inner}>
                  Title
                </Txt>
                <Txt style={[styles.small, { flex: 1 }]} color={inner} numberOfLines={1}>
                  {post.title}
                </Txt>
              </View>
              <View style={styles.kv}>
                <Txt style={[styles.small, styles.key]} color={inner}>
                  Content
                </Txt>
                <Txt style={[styles.small, { flex: 1 }]} color={inner} numberOfLines={2}>
                  {post.body}
                </Txt>
              </View>
            </View>
            {photos[0] && (
              <View style={{ alignSelf: 'flex-end' }}>
                <Image source={imageSource(photos[0])} style={{ width: 28 * s, height: 28 * s, borderRadius: 2 }} />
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
            <Stars value={rating} onChange={onRating} size={22 * s} gap={2} color={inner} emptyColor="rgba(251,250,250,0.3)" />
            <Txt style={[styles.small, { marginLeft: 'auto' }]} color={inner}>
              ({rating || '-'}/5)
            </Txt>
          </View>

          {/* Comment */}
          <View style={[styles.cell, styles.border, { minHeight: 110 * s }]}>
            <Txt style={styles.small} color={inner}>
              Comment
            </Txt>
            {onComment ? (
            <TextInput
              value={comment}
              onChangeText={(t) => onComment(t.slice(0, 80))}
              placeholder="게시물에 대한 의견을 남겨주세요. *"
              placeholderTextColor="rgba(251,250,250,0.55)"
              multiline
              style={[styles.input, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
            />
            ) : (
              <Txt style={styles.input} color={inner}>
                {comment}
              </Txt>
            )}
          </View>
        </View>

        <Txt style={[styles.to, { marginTop: 12 * s }]} color={inner}>
          from. <Txt style={styles.toName} color={inner}>{memberById(from).name}</Txt>
        </Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  notch: { position: 'absolute', backgroundColor: colors.paper },
  to: { fontFamily: fonts.medium, fontSize: 14 },
  toName: { fontFamily: fonts.bold, fontSize: 14 },
  box: { borderWidth: 1, borderColor: 'rgba(251,250,250,0.8)' },
  cell: { paddingHorizontal: 8, paddingVertical: 8 },
  border: { borderTopWidth: 1, borderTopColor: 'rgba(251,250,250,0.8)' },
  small: { fontFamily: fonts.medium, fontSize: 11 },
  tiny: { fontFamily: fonts.medium, fontSize: 9 },
  key: { width: 44 },
  kv: { flexDirection: 'row' },
  bookTitle: { fontFamily: fonts.bold, fontSize: 22, marginTop: 4 },
  more: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    paddingHorizontal: 3,
    borderRadius: 3,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  input: { fontFamily: fonts.medium, fontSize: 12, color: colors.white2, marginTop: 6, minHeight: 60, textAlignVertical: 'top', padding: 0 },
});
