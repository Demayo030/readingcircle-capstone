import { router, useLocalSearchParams } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { useScale } from '@/components/Frame';
import { showDialog } from '@/components/Dialog';
import { Icon } from '@/components/Icon';
import { notify } from '@/components/notify';
import { Paper } from '@/components/Paper';
import { CircleActionButton } from '@/components/RoundControls';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { circleArt, coverImages } from '@/data/assets';
import { penColor } from '@/data/clubStore';
import { bookHeldBy, circles, hasRead, memberById } from '@/data/seed';
import { useCircle, useMe } from '@/data/store';
import type { Book } from '@/data/types';
import { colors, fonts } from '@/theme/tokens';

/** Figma 프레임에서 상단바(상태바 포함) 높이. 아래 좌표는 모두 Figma 프레임 기준이고 이 값을 빼서 쓴다. */
const FIGMA_BAR = 103;

/**
 * 서클 화면 — 교환독서 사이클 (독서별 게시판 103:17878 / 전원도서설정완료_서클 15:15621)
 * 좌표·크기는 Figma(430 폭) 수치를 화면 폭 비율로만 맞춘다.
 */
export default function CircleScreen() {
  const { circleId } = useLocalSearchParams<{ circleId: string }>();
  const found = useCircle(circleId);
  const fallback = useCircle(circles[0].id)!;
  const circle = found ?? fallback;
  const s = useScale();
  const me = useMe();
  const insets = useSafeAreaInsets();

  const fy = (y: number) => (y - FIGMA_BAR) * s;
  const W = 430 * s;

  // 링(Exclude 372×372, 29,312) → 중심 (215, 498), 바깥 반지름 186, 두께 38
  const ring = { cx: 215 * s, cy: fy(498), outer: 186 * s, width: 38 * s };
  const book = { w: 106 * s, h: 155 * s };
  // 위 → 오른쪽 → 아래 → 왼쪽 (Figma 15:15632 / 15:15641 / 15:15636 / 15:15646)
  const slots = [
    { x: 161, y: 236 },
    { x: 308, y: 400 },
    { x: 161, y: 569 },
    { x: 16, y: 400 },
  ];
  // 링 위 꺾쇠 화살표 중심 (Figma Chevron 15:15627 / 15:15626 / 15:15628 / 15:15629). 시계방향을 가리킨다.
  const ticks = [
    { x: 115, y: 369, rot: 0 },
    { x: 312, y: 368, rot: 90 },
    { x: 312, y: 621, rot: 180 },
    { x: 115, y: 621, rot: 270 },
  ];

  // 로그인한 사람이 항상 맨 위에 오도록 자리 순서를 돌린다 (시계방향 순서는 유지)
  const start = me ? Math.max(0, circle.memberIds.indexOf(me)) : 0;
  const seats = [...circle.memberIds.slice(start), ...circle.memberIds.slice(0, start)];

  const openBook = (b: Book) => {
    if (me && !hasRead(circle, b, me)) {
      notify('아직 읽지 않은 책입니다.\n자기 차례에 읽은 책의 게시판만 볼 수 있어요.');
      return;
    }
    router.push(`/book/${b.id}`);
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
            <Pressable onPress={() => router.push(`/chat/${circle.id}`)} hitSlop={6} accessibilityLabel="채팅방">
              <Icon shadow name="chat-outline" size={27} color={colors.white2} strokeWidth={2} />
            </Pressable>
            <Pressable onPress={() => router.push(`/notice/${circle.id}`)} hitSlop={6} accessibilityLabel="공지사항·교환 일정">
              <Icon shadow name="calendar" size={27} color={colors.white2} strokeWidth={2} />
            </Pressable>
            <Pressable
              onPress={() =>
                showDialog({
                  title: circle.name,
                  actions: [
                    { label: '공지사항 · 교환일정', onPress: () => router.push(`/notice/${circle.id}`) },
                    { label: '채팅방', onPress: () => router.push(`/chat/${circle.id}`) },
                    { label: '내 펜 색 바꾸기', onPress: () => router.push(`/circle/pen/${circle.id}`) },
                    { label: '닫기', tone: 'cancel' },
                  ],
                })
              }
              hitSlop={6}
              accessibilityLabel="더보기"
            >
              <Icon shadow name="more" size={29} color={colors.white2} />
            </Pressable>
          </View>
        }
      >
        {/* Figma 상단바(103:19988): 표지 그림을 459×827 크기로, 상단바 아래 끝에서 158px 아래까지 내려 잘라 보여준다 */}
        <View style={StyleSheet.absoluteFill}>
          <Image
            source={circleArt(circle)}
            resizeMode="cover"
            style={{ position: 'absolute', left: -14 * s, width: 459 * s, height: 827 * s, bottom: -158 * s }}
          />
          {/* Figma: inset shadow 0 -67 42 rgba(0,0,0,.31) — 아래쪽으로 어두워지는 그림자 */}
          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0.15" stopColor="#000" stopOpacity="0" />
                <Stop offset="1" stopColor="#000" stopOpacity="0.31" />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#shade)" />
          </Svg>
        </View>
      </TopBar>

      <ScrollView
        contentContainerStyle={{ height: fy(869) + 24 * s + Math.max(insets.bottom, 8), width: W, alignSelf: 'center' }}
        showsVerticalScrollIndicator={false}
      >
        {/* 교환 차수 (89:14014, top 195) */}
        <View style={[styles.roundRow, { top: fy(195) }]}>
          <View style={styles.dot} />
          <Txt variant="captionBold" color={colors.black}>
            교환 {circle.round}차
          </Txt>
          <View style={styles.dot} />
        </View>

        <Svg width={W} height={fy(720)} style={StyleSheet.absoluteFill} pointerEvents="none">
          <Circle cx={ring.cx} cy={ring.cy} r={ring.outer - ring.width / 2} stroke={colors.ring} strokeWidth={ring.width} fill="none" />
        </Svg>

        {seats.map((memberId, i) => {
          const holder = memberById(memberId);
          const b = bookHeldBy(circle, memberId);
          const slot = slots[i];
          if (!b) return null;
          const locked = !!me && !hasRead(circle, b, me);
          return (
            <View key={memberId} style={[styles.bookSlot, { left: slot.x * s, top: fy(slot.y), width: book.w, gap: 14 * s }]}>
              {/* 표지만 누를 수 있고 이름표는 누르지 않는다 */}
              <Pressable
                onPress={() => openBook(b)}
                style={({ pressed }) => [styles.coverShadow, pressed && { opacity: 0.85 }]}
                accessibilityRole="button"
                accessibilityLabel={`${b.title} 게시판 열기, ${holder.name} 차례${locked ? ', 아직 읽지 않은 책' : ''}`}
              >
                <Image source={coverImages[b.cover]} style={{ width: book.w, height: book.h }} resizeMode="cover" />
              </Pressable>
              <View style={[styles.chip, { backgroundColor: penColor(holder.id, circle.id), width: 81 * s, height: 27 * s, borderRadius: 17 * s }]}>
                <Txt variant="small" color={colors.white} style={{ fontFamily: fonts.medium }}>
                  {holder.name}
                </Txt>
              </View>
            </View>
          );
        })}

        {/* 화살표는 책 위에 그려서 가려지지 않게 */}
        <Svg width={W} height={fy(720)} style={StyleSheet.absoluteFill} pointerEvents="none">
          {ticks.map((t) => {
            const l = 6.5 * s;
            return (
              <Path
                key={t.rot}
                d={`M${-l} ${-l} L${l} ${-l} L${l} ${l}`}
                stroke="#fff"
                strokeWidth={3 * s}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                transform={`translate(${t.x * s} ${fy(t.y)}) rotate(${t.rot})`}
              />
            );
          })}
        </Svg>

        {/* 다음 회차로 넘기기 / 교환독서 종료하기 / 리포트 작성하기 (89:14022: top 818, 361×51) */}
        <View style={{ position: 'absolute', top: fy(818), left: 33 * s, width: 361 * s }}>
          <CircleActionButton circle={circle} height={51 * s} />
        </View>
      </ScrollView>
    </Paper>
  );
}

const styles = StyleSheet.create({
  icons: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  roundRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.grayMid },
  bookSlot: { position: 'absolute', alignItems: 'center' },
  coverShadow: {
    shadowColor: '#000',
    shadowOpacity: 0.32,
    shadowRadius: 13,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  chip: { alignItems: 'center', justifyContent: 'center' },
});
