import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useScale } from '@/components/Frame';
import { notify } from '@/components/notify';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { bookCover } from '@/data/assets';
import { nameIn, penColor, useClub } from '@/data/clubStore';
import { books } from '@/data/seed';
import { useCircle } from '@/data/store';
import type { MemberId } from '@/data/types';
import { colors, fonts } from '@/theme/tokens';

/**
 * 교환순서 변경 (교환 순서 설정 창 2:7052, 관리자).
 * 책(자리)을 하나 누른 뒤 바꿀 자리를 누르면 두 자리가 바뀐다.
 * 교환 중간에도 바꿀 수 있다: 지금까지 읽은 차례는 그대로 두고, 다음 교환부터 새 순서로 넘어간다.
 */
export default function CircleOrder() {
  const { circleId } = useLocalSearchParams<{ circleId: string }>();
  const circle = useCircle(circleId);
  const s = useScale();
  const { reorder } = useClub();
  const [order, setOrder] = useState<MemberId[]>(() => circle?.memberIds ?? []);
  const [picked, setPicked] = useState<number | null>(null);
  if (!circle) return null;

  const editable = !circle.readingDone;
  // 위 → 오른쪽 → 아래 → 왼쪽 (Figma 54:7451 / 54:7447 / 54:7443 / 54:7439, 398×529 박스 기준)
  // 3·5·6명은 링 위 꼭짓점(삼각형·오각형·육각형)에, 인원이 많으면 표지를 조금 작게
  const n = order.length;
  const k = n >= 6 ? 0.74 : n === 5 ? 0.82 : 1;
  const bw = 106 * k;
  const bh = 155 * k;
  const slots =
    n === 4
      ? [
          { x: 145, y: 0 },
          { x: 292, y: 164 },
          { x: 145, y: 333 },
          { x: 0, y: 164 },
        ]
      : Array.from({ length: n }, (_, i) => {
          const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
          const r = n === 3 ? 170 : 165;
          return { x: 199 + r * Math.cos(a) - bw / 2, y: 264 + r * Math.sin(a) - bh / 2 - 20 };
        });
  // 지금 각자 읽고 있는 책
  const heldBook = (id: MemberId) => books.find((b) => circle.bookIds.includes(b.id) && b.holders[circle.round - 1] === id);

  const tap = (i: number) => {
    if (!editable) {
      notify('마지막 교환까지 끝난 서클이에요\n더 바꿀 교환 순서가 없어요.');
      return;
    }
    if (picked === null) {
      setPicked(i);
      return;
    }
    if (picked !== i) {
      const next = [...order];
      [next[picked], next[i]] = [next[i], next[picked]];
      setOrder(next);
    }
    setPicked(null);
  };

  return (
    <Paper>
      <TopBar
        title="교환순서 변경"
        right={
          <Pressable
            onPress={() => {
              if (editable && order.join() !== circle.memberIds.join()) {
                const ok = reorder(circle.id, order, circle.round);
                if (!ok) {
                  notify(
                    '이 순서로는 바꿀 수 없어요\n남은 교환에서 이미 읽은 도서를 다시 받는 사람이 생겨요. 다른 순서를 골라 주세요.',
                  );
                  return;
                }
              }
              if (router.canGoBack()) router.back();
              else router.replace(`/circle/${circle.id}`);
            }}
            hitSlop={10}
            accessibilityRole="button"
          >
            <Txt variant="headerBold" color={editable ? colors.black : colors.gray}>
              완료
            </Txt>
          </Pressable>
        }
      />
      <View style={{ paddingHorizontal: 16, paddingTop: 57 * s }}>
        <Txt style={styles.h1}>{editable ? '도서를 눌러 순서를 변경해주세요.' : '지금의 교환 순서예요.'}</Txt>
        <Txt variant="small" color={colors.gray} style={{ marginTop: 8 }}>
          {editable
            ? `바꿀 도서 두 권을 차례로 누르면 자리가 바뀌어요. 지금까지 읽은 순서는 그대로 두고, ${circle.round + 1}차 교환부터 새 순서로 시계방향으로 넘어가요.`
            : '마지막 교환까지 끝나서 더 바꿀 순서가 없어요.'}
        </Txt>
        <View style={{ width: 398 * s, height: 529 * s, marginTop: 40 * s, alignSelf: 'center' }}>
          <Svg width={398 * s} height={529 * s} style={StyleSheet.absoluteFill}>
            <Circle cx={199 * s} cy={264 * s} r={167 * s} stroke={colors.ring} strokeWidth={38 * s} fill="none" />
          </Svg>
          {order.map((id, i) => {
            const b = heldBook(id);
            const slot = slots[i];
            const on = picked === i;
            return (
              <Pressable
                key={id}
                onPress={() => tap(i)}
                style={[styles.slot, { left: slot.x * s, top: slot.y * s, width: bw * s, gap: 14 * s }]}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${nameIn(id, circle.id)}의 도서 ${b?.title ?? '도서 설정 전'}`}
              >
                {b ? (
                  <Image source={bookCover(b)} style={[styles.cover, { width: bw * s, height: bh * s }, on && styles.on]} />
                ) : (
                  <View style={[styles.empty, { width: bw * s, height: bh * s }, on && styles.on]}>
                    <Txt variant="caption" color={colors.gray}>
                      도서 설정 전
                    </Txt>
                  </View>
                )}
                <View
                  style={[
                    styles.chip,
                    { backgroundColor: penColor(id, circle.id), width: 81 * s * Math.max(k, 0.9), height: 27 * s },
                  ]}
                >
                  <Txt style={styles.chipText}>{nameIn(id, circle.id)}</Txt>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    </Paper>
  );
}

const styles = StyleSheet.create({
  h1: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 36, color: colors.black },
  slot: { position: 'absolute', alignItems: 'center' },
  cover: { shadowColor: '#000', shadowOpacity: 0.32, shadowRadius: 13, shadowOffset: { width: 0, height: 0 } },
  on: { borderWidth: 3, borderColor: colors.point },
  empty: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.gray,
    backgroundColor: 'rgba(251,250,250,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: { borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  chipText: { fontFamily: fonts.medium, fontSize: 14, color: colors.white2 },
});
