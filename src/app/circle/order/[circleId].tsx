import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useScale } from '@/components/Frame';
import { notify } from '@/components/notify';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { coverImages } from '@/data/assets';
import { nameIn, penColor, useClub } from '@/data/clubStore';
import { books } from '@/data/seed';
import { useCircle } from '@/data/store';
import type { MemberId } from '@/data/types';
import { colors, fonts } from '@/theme/tokens';

/**
 * 교환순서 변경 (교환 순서 설정 창 2:7052, 관리자).
 * 책(자리)을 하나 누른 뒤 바꿀 자리를 누르면 두 자리가 바뀐다.
 * 교환이 시작되면 순서를 바꿀 수 없다 (새로 만든 서클의 1차, 첫 교환 전까지만).
 */
export default function CircleOrder() {
  const { circleId } = useLocalSearchParams<{ circleId: string }>();
  const circle = useCircle(circleId);
  const s = useScale();
  const { reorder } = useClub();
  const [order, setOrder] = useState<MemberId[]>(() => circle?.memberIds ?? []);
  const [picked, setPicked] = useState<number | null>(null);
  if (!circle) return null;

  const editable = circle.id.startsWith('c-') && circle.round === 1;
  // 위 → 오른쪽 → 아래 → 왼쪽 (Figma 54:7451 / 54:7447 / 54:7443 / 54:7439, 398×529 박스 기준)
  const slots = [
    { x: 145, y: 0 },
    { x: 292, y: 164 },
    { x: 145, y: 333 },
    { x: 0, y: 164 },
  ];
  const ownBook = (id: MemberId) => books.find((b) => circle.bookIds.includes(b.id) && b.holders[0] === id);

  const tap = (i: number) => {
    if (!editable) {
      notify('교환이 시작된 서클이에요\n교환 순서는 새 서클의 첫 교환 전까지만 바꿀 수 있어요.');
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
              if (editable) reorder(circle.id, order);
              router.back();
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
        <Txt style={styles.h1}>{editable ? '책을 눌러 순서를 변경해주세요.' : '지금의 교환 순서예요.'}</Txt>
        <Txt variant="small" color={colors.gray} style={{ marginTop: 8 }}>
          {editable ? '바꿀 책 두 권을 차례로 누르면 자리가 바뀌어요. 책은 시계방향으로 넘어가요.' : '교환이 시작된 뒤에는 순서를 바꿀 수 없어요.'}
        </Txt>
        <View style={{ width: 398 * s, height: 529 * s, marginTop: 40 * s, alignSelf: 'center' }}>
          <Svg width={398 * s} height={529 * s} style={StyleSheet.absoluteFill}>
            <Circle cx={199 * s} cy={264 * s} r={167 * s} stroke={colors.ring} strokeWidth={38 * s} fill="none" />
          </Svg>
          {order.map((id, i) => {
            const b = ownBook(id);
            const slot = slots[i];
            const on = picked === i;
            return (
              <Pressable
                key={id}
                onPress={() => tap(i)}
                style={[styles.slot, { left: slot.x * s, top: slot.y * s, width: 106 * s, gap: 14 * s }]}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${nameIn(id, circle.id)}의 책 ${b?.title ?? '도서 설정 전'}`}
              >
                {b ? (
                  <Image source={coverImages[b.cover]} style={[styles.cover, { width: 106 * s, height: 155 * s }, on && styles.on]} />
                ) : (
                  <View style={[styles.empty, { width: 106 * s, height: 155 * s }, on && styles.on]}>
                    <Txt variant="caption" color={colors.gray}>
                      도서 설정 전
                    </Txt>
                  </View>
                )}
                <View style={[styles.chip, { backgroundColor: penColor(id, circle.id), width: 81 * s, height: 27 * s }]}>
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
  h1: { fontFamily: fonts.bold, fontSize: 24, color: colors.black },
  slot: { position: 'absolute', alignItems: 'center' },
  cover: { shadowColor: '#000', shadowOpacity: 0.32, shadowRadius: 13, shadowOffset: { width: 0, height: 0 } },
  on: { borderWidth: 3, borderColor: colors.point },
  empty: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.gray, backgroundColor: 'rgba(251,250,250,0.85)', alignItems: 'center', justifyContent: 'center' },
  chip: { borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  chipText: { fontFamily: fonts.medium, fontSize: 14, color: colors.white2 },
});
