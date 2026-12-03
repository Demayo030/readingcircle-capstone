import { router, useLocalSearchParams } from 'expo-router';
import { Image, ImageBackground, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useScale } from '@/components/Frame';
import { Icon } from '@/components/Icon';
import { notify } from '@/components/notify';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { coverImages, images } from '@/data/assets';
import { bookById, circles, memberById } from '@/data/seed';
import { colors, radius, shadow } from '@/theme/tokens';

/** 서클 화면 — 교환독서 사이클 (독서별 게시판, 103:17878) */
export default function CircleScreen() {
  const { circleId } = useLocalSearchParams<{ circleId: string }>();
  const circle = circles.find((c) => c.id === circleId) ?? circles[0];
  const s = useScale();

  const W = 430 * s;
  const H = 560 * s;
  const cx = W / 2;
  const cy = 277 * s;
  const book = { w: 106 * s, h: 154 * s };
  // 위 → 오른쪽 → 아래 → 왼쪽 (Figma 배치 좌표)
  const slots = [
    { x: 161, y: 33 },
    { x: 308, y: 197 },
    { x: 161, y: 366 },
    { x: 15, y: 197 },
  ];

  const tick = (angle: number) => {
    const r = 152 * s;
    const a = (angle * Math.PI) / 180;
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    const l = 9 * s;
    // 진행 방향(시계방향)을 가리키는 꺾쇠
    const rot = angle + 90;
    return <Path key={angle} d={`M${-l} ${-l} L0 0 L${-l} ${l}`} stroke="#fff" strokeWidth={2.6 * s} fill="none" transform={`translate(${x} ${y}) rotate(${rot})`} />;
  };

  return (
    <Paper>
      <TopBar
        tone="main"
        title={circle.name}
        titleBold
        style={{ backgroundColor: 'transparent' }}
        right={
          <View style={styles.icons}>
            <Pressable onPress={() => notify('공지는 다음 단계에서 연결돼요.')} hitSlop={6} accessibilityLabel="공지">
              <Icon name="chat-outline" size={26} color={colors.white2} strokeWidth={2} />
            </Pressable>
            <Pressable onPress={() => notify('교환 일정은 다음 단계에서 연결돼요.')} hitSlop={6} accessibilityLabel="교환 일정">
              <Icon name="calendar" size={26} color={colors.white2} strokeWidth={2} />
            </Pressable>
            <Pressable onPress={() => notify('서클 메뉴는 다음 단계에서 연결돼요.')} hitSlop={6} accessibilityLabel="더보기">
              <Icon name="more" size={24} color={colors.white2} />
            </Pressable>
          </View>
        }
      >
        <ImageBackground source={images.circleCover} resizeMode="cover" style={StyleSheet.absoluteFill}>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.08)' }]} />
        </ImageBackground>
      </TopBar>

      <View style={{ alignItems: 'center', paddingTop: 90 * s }}>
        <View style={styles.roundRow}>
          <View style={styles.dot} />
          <Txt variant="captionBold">교환 {circle.round}차</Txt>
          <View style={styles.dot} />
        </View>

        <View style={{ width: W, height: H }}>
          <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
            <Circle cx={cx} cy={cy} r={152 * s} stroke={colors.ring} strokeWidth={36 * s} fill="none" />
            {[315, 45, 135, 225].map(tick)}
          </Svg>

          {circle.bookIds.map((id, i) => {
            const b = bookById(id)!;
            const holder = memberById(b.holderId);
            const slot = slots[i];
            return (
              <Pressable
                key={id}
                onPress={() => router.push(`/book/${b.id}`)}
                style={[styles.bookSlot, { left: slot.x * s, top: slot.y * s, width: book.w }]}
                accessibilityRole="button"
                accessibilityLabel={`${b.title} 게시판 열기, ${holder.name} 차례`}
              >
                <View style={shadow.sticker}>
                  <Image source={coverImages[b.cover]} style={{ width: book.w, height: book.h }} resizeMode="cover" />
                </View>
                <View style={[styles.chip, { backgroundColor: holder.color, marginTop: 15 * s, width: 80 * s }]}>
                  <Txt variant="small" color={colors.white2}>
                    {holder.name}
                  </Txt>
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
  icons: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  roundRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 0 },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.grayMid },
  bookSlot: { position: 'absolute', alignItems: 'center' },
  chip: { height: 26, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
