import { router, useLocalSearchParams } from 'expo-router';
import { Image, ImageBackground, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useScale } from '@/components/Frame';
import { Icon } from '@/components/Icon';
import { notify } from '@/components/notify';
import { Paper } from '@/components/Paper';
import { askEndCircle } from '@/components/RoundControls';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { coverImages, images } from '@/data/assets';
import { circleStatus, useReports } from '@/data/reportStore';
import { bookHeldBy, circles, hasRead, lastRound, memberById } from '@/data/seed';
import { useCircle, useMe } from '@/data/store';
import type { Book } from '@/data/types';
import { colors, radius, shadow } from '@/theme/tokens';

/** 서클 화면 — 교환독서 사이클 (독서별 게시판, 103:17878) */
export default function CircleScreen() {
  const { circleId } = useLocalSearchParams<{ circleId: string }>();
  const found = useCircle(circleId);
  const fallback = useCircle(circles[0].id)!;
  const circle = found ?? fallback;
  const s = useScale();
  const me = useMe();
  const { reports, endCircle } = useReports();
  const status = circleStatus(reports, circle.id, me);
  // 마지막 차수(4차)에서 방장(관리자)에게만 보이는 종료 버튼 (103:19961). 홈과 같은 규칙.
  const canEnd = circle.round >= lastRound(circle) && status === 'active' && !!me && !!memberById(me).isAdmin;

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

  // 꺾쇠 화살표: 링 위 책 사이 4곳에 놓고, 책이 넘어가는 시계방향을 가리키게 돌린다.
  // 아래쪽 두 개는 양옆 이름표에 가리지 않도록 조금 더 아래(60°, 120°)에 둔다.
  const ringR = 152 * s;
  const ticks = [225, 315, 60, 120].map((deg) => {
    const a = (deg * Math.PI) / 180;
    // 'ㄱ' 모양의 꼭짓점이 접선(시계방향)을 향하도록: 회전각 = 각도 + 90 + 45
    return { x: cx + ringR * Math.cos(a), y: cy + ringR * Math.sin(a), rot: (deg + 135) % 360 };
  });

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
            <Pressable onPress={() => notify('채팅방은 다음 단계에서 연결돼요.')} hitSlop={6} accessibilityLabel="채팅방">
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
          </Svg>

          {seats.map((memberId, i) => {
            const holder = memberById(memberId);
            const b = bookHeldBy(circle, memberId);
            const slot = slots[i];
            if (!b) return null;
            const locked = !!me && !hasRead(circle, b, me);
            return (
              <View key={memberId} style={[styles.bookSlot, { left: slot.x * s, top: slot.y * s, width: book.w }]}>
                {/* 표지만 누를 수 있고 이름표는 누르지 않는다 */}
                <Pressable
                  onPress={() => openBook(b)}
                  style={({ pressed }) => [shadow.sticker, pressed && { opacity: 0.85 }]}
                  accessibilityRole="button"
                  accessibilityLabel={`${b.title} 게시판 열기, ${holder.name} 차례${locked ? ', 아직 읽지 않은 책' : ''}`}
                >
                  <Image source={coverImages[b.cover]} style={{ width: book.w, height: book.h }} resizeMode="cover" />
                </Pressable>
                <View style={[styles.chip, { backgroundColor: holder.color, marginTop: 15 * s, width: 80 * s }]}>
                  <Txt variant="small" color={colors.white2}>
                    {holder.name}
                  </Txt>
                </View>
              </View>
            );
          })}

          {/* 화살표는 책 위에 그려서 가려지지 않게 */}
          <Svg width={W} height={H} style={StyleSheet.absoluteFill} pointerEvents="none">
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
                  transform={`translate(${t.x} ${t.y}) rotate(${t.rot})`}
                />
              );
            })}
          </Svg>
        </View>

        {canEnd && (
          <Pressable
            onPress={() => askEndCircle(circle, endCircle)}
            style={({ pressed }) => [styles.endButton, { width: 398 * s, height: 56 * s, marginTop: 24 * s }, pressed && { opacity: 0.8 }]}
            accessibilityRole="button"
          >
            <Txt variant="bodyBold" color="#C0392B">
              교환독서 종료하기
            </Txt>
          </Pressable>
        )}
        {status === 'needsReport' && (
          <Pressable
            onPress={() => router.push(`/report/${circle.id}`)}
            style={({ pressed }) => [styles.endButton, { width: 398 * s, height: 56 * s, marginTop: 24 * s }, pressed && { opacity: 0.8 }]}
            accessibilityRole="button"
          >
            <Txt variant="bodyBold" color={colors.main}>
              리포트 작성하기
            </Txt>
          </Pressable>
        )}
      </View>
    </Paper>
  );
}

const styles = StyleSheet.create({
  icons: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  roundRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 0 },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.grayMid },
  bookSlot: { position: 'absolute', alignItems: 'center' },
  endButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.grayMid,
    backgroundColor: colors.white2,
  },
  chip: { height: 26, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
