import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { useScale } from '@/components/Frame';
import { showDialog } from '@/components/Dialog';
import { Icon } from '@/components/Icon';
import { confirmAsk, notify } from '@/components/notify';
import { Paper } from '@/components/Paper';
import { CircleActionButton } from '@/components/RoundControls';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { circleArt, bookCover } from '@/data/assets';
import { inkOn, isCircleAdmin, nameIn, penColor, useClub } from '@/data/clubStore';
import { useReports } from '@/data/reportStore';
import { bookHeldBy, books, circles, hasRead, lastRound, memberById } from '@/data/seed';
import { useChat } from '@/data/chatStore';
import { useCircle, useMe, useStore } from '@/data/store';
import type { Book } from '@/data/types';
import { colors, fonts } from '@/theme/tokens';

/** Figma 프레임에서 상단바(상태바 포함) 높이. 아래 좌표는 모두 Figma 프레임 기준이고 이 값을 빼서 쓴다. */
const FIGMA_BAR = 103;

/**
 * 서클 화면 — 교환독서 사이클 (독서별 게시판 103:17878 / 전원도서설정완료_서클 15:15621)
 * 좌표·크기는 Figma(430 폭) 수치를 화면 폭 비율로만 맞춘다.
 */
export default function CircleScreen() {
  const { circleId, created } = useLocalSearchParams<{ circleId: string; created?: string }>();
  // 새 서클을 만들고 바로 들어왔을 때 '새 서클이 생성되었습니다.' (1초)
  const [toast, setToast] = useState(!!created);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(false), 1000);
    return () => clearTimeout(t);
  }, [toast]);
  const found = useCircle(circleId);
  const fallback = useCircle(circles[0].id)!;
  // 해체 직후 화면이 닫히는 동안 다른 서클로 바뀌어 그려지지 않도록 마지막 서클을 붙잡아 둔다
  const [kept, setKept] = useState(found);
  if (found && found !== kept) setKept(found);
  const circle = found ?? kept ?? fallback;
  const s = useScale();
  const me = useMe();
  const insets = useSafeAreaInsets();
  const { removeCircle, joinAll, exchanged, seeExchanged, removeExchange } = useClub();
  const admin = isCircleAdmin(circle, me);
  const { reports, purgeCircle: purgeReports } = useReports();
  const { setRound, purgeCircle: purgePosts } = useStore();
  const { addSystem, unreadCount, purgeCircle: purgeChat } = useChat();
  // 마지막 교환까지 끝났는데 아직 종료하지 않은 서클(독서팟)에 들어오면 '교환 완료' 팝업 (89:14100)
  const archived = !!reports[circle.id];
  // 내가 고른 책 (직접 만든 서클의 책만 바꿀 수 있다)
  const myBook = books.find((b) => circle.bookIds.includes(b.id) && b.holders[0] === me && b.id.startsWith('nb-'));
  const waitingEnd = !!circle.readingDone && !archived;
  // 아직 확인하지 않은 교환 완료가 있으면 (마지막 교환이 아닐 때) 들어오는 순간 팝업 + 확인 처리
  const unseenRound = me && exchanged[circle.id] && !exchanged[circle.id].seen.includes(me) ? exchanged[circle.id].round : 0;
  useEffect(() => {
    if (!unseenRound || !me) return;
    seeExchanged(circle.id, me);
    if (waitingEnd) return; // 마지막 교환이면 아래 '교환 완료' 팝업이 대신 뜬다
    const round = unseenRound;
    const t = setTimeout(
      () =>
        showDialog({
          title: `${round}차 교환이 완료되었어요!`,
          message: admin
            ? "도서가 다음 차례로 넘어갔어요.\n교환을 못 했다면 '교환 취소하기'로 이전 회차로 되돌려 주세요."
            : '도서가 다음 차례로 넘어갔어요.',
          actions: admin
            ? [
                {
                  label: '교환 취소하기',
                  onPress: () => {
                    setRound(circle.id, round - 1);
                    removeExchange(circle.id, round);
                    addSystem(
                      circle.id,
                      `관리자가 ${round}차 교환을 취소했어요. 교환일을 다시 정할 때까지 ${round - 1}차로 읽어요.`,
                    );
                  },
                },
              ]
            : [],
        }),
      300,
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [circle.id, unseenRound]);

  useEffect(() => {
    if (!waitingEnd) return;
    const t = setTimeout(
      () =>
        showDialog({
          title: `${lastRound(circle)}차 교환이 완료되었어요!`,
          message: admin
            ? "마지막 교환까지 모두 끝났어요.\n아래 '교환독서 종료하기'로 마무리하거나, 교환을 못 했다면 '교환 취소하기'로 이전 회차로 되돌려 주세요."
            : '마지막 교환까지 모두 끝났어요.\n관리자가 교환독서를 종료하면 리포트를 작성할 수 있어요.',
          actions: [
            ...(admin
              ? [
                  {
                    label: '교환 취소하기',
                    onPress: () => {
                      const back = lastRound(circle) - 1;
                      setRound(circle.id, back);
                      addSystem(circle.id, `관리자가 ${lastRound(circle)}차 교환을 취소했어요. ${back}차로 되돌아갔어요.`);
                    },
                  },
                ]
              : []),
          ],
        }),
      300,
    );
    return () => clearTimeout(t);
    // 들어올 때마다 한 번
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [circle.id, waitingEnd]);

  const fy = (y: number) => (y - FIGMA_BAR) * s;
  const W = 430 * s;

  // 링(Exclude 372×372, 29,312) → 중심 (215, 498), 바깥 반지름 186, 두께 38
  const ring = { cx: 215 * s, cy: fy(498), outer: 186 * s, width: 38 * s };
  // 인원이 많으면 책을 조금 작게 (5명 72%, 6명 66%) — 양옆 표지가 화면 밖으로 나가거나 화살표와 겹치지 않게
  const n = circle.memberIds.length;
  const k = n >= 6 ? 0.66 : n === 5 ? 0.72 : 1;
  const book = { w: 106 * s * k, h: 155 * s * k };
  // 3명 삼각형 · 4명 다이아몬드는 Figma 좌표 그대로, 5명 오각형 · 6명 육각형은 링 위 꼭짓점에 둔다
  const three = n === 3;
  // 위 → 오른쪽 → 아래 → 왼쪽 (Figma 15:15632 / 15:15641 / 15:15636 / 15:15646)
  const polygon = (count: number, r: number) =>
    Array.from({ length: count }, (_, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / count;
      // 꼭짓점이 표지 가운데에 오도록 (이름표만큼 살짝 위로)
      return { x: 215 + r * Math.cos(a) - (106 * k) / 2, y: 498 + r * Math.sin(a) - (155 * k) / 2 - 18 };
    });
  const slots = three
    ? [
        { x: 162, y: 236 },
        { x: 307, y: 487 },
        { x: 17, y: 487 },
      ]
    : n === 4
      ? [
          { x: 161, y: 236 },
          { x: 308, y: 400 },
          { x: 161, y: 569 },
          { x: 16, y: 400 },
        ]
      : polygon(n, n >= 6 ? 176 : 168);
  // 링 위 꺾쇠 화살표 중심 (Figma Chevron 15:15627 / 15:15626 / 15:15628 / 15:15629). 시계방향을 가리킨다.
  // 삼각형·오각형·육각형은 책 사이(링 가운데 반지름)에 둔다. 각도 θ인 자리의 화살표는 θ+135°로 돌린다
  const between = (count: number) =>
    Array.from({ length: count }, (_, i) => {
      const deg = -90 + ((i + 0.5) * 360) / count;
      const a = (deg * Math.PI) / 180;
      return { x: 215 + 167 * Math.cos(a), y: 498 + 167 * Math.sin(a), rot: deg + 135 };
    });
  // 링(반지름 167) 위에서 책·이름표에 가려지지 않은 구간마다, 그 구간 한가운데에 화살표를 둔다.
  // 각도 가운데가 아니라 '보이는 링' 가운데라서 양옆 책까지 거리가 같다. 구간 수가 안 맞으면 각도 가운데로.
  const ticks = (() => {
    const chipW = 81 * Math.max(k, 0.9);
    const boxes = slots.map((sl) => {
      const w = Math.max(106 * k, chipW);
      const cx = sl.x + (106 * k) / 2;
      return { x0: cx - w / 2, x1: cx + w / 2, y0: sl.y, y1: sl.y + 155 * k + 14 + 27 };
    });
    const STEP = 0.5;
    const covered = (deg: number) => {
      const a = (deg * Math.PI) / 180;
      const px = 215 + 167 * Math.cos(a);
      const py = 498 + 167 * Math.sin(a);
      return boxes.some((b) => px >= b.x0 && px <= b.x1 && py >= b.y0 && py <= b.y1);
    };
    // 맨 위 책 가운데(-90°)는 가려져 있으니 거기서부터 한 바퀴 돌며 빈 구간을 모은다
    const arcs: { from: number; to: number }[] = [];
    let open: number | null = null;
    for (let d = -90; d <= 270; d += STEP) {
      const free = !covered(d);
      if (free && open === null) open = d;
      if (!free && open !== null) {
        arcs.push({ from: open, to: d - STEP });
        open = null;
      }
    }
    if (arcs.length !== n) return between(n);
    return arcs.map(({ from, to }) => {
      const deg = (from + to) / 2;
      const a = (deg * Math.PI) / 180;
      return { x: 215 + 167 * Math.cos(a), y: 498 + 167 * Math.sin(a), rot: deg + 135 };
    });
  })();

  // 로그인한 사람이 항상 맨 위에 오도록 자리 순서를 돌린다 (시계방향 순서는 유지)
  const start = me ? Math.max(0, circle.memberIds.indexOf(me)) : 0;
  const seats = [...circle.memberIds.slice(start), ...circle.memberIds.slice(0, start)];

  const openBook = (b: Book) => {
    if (me && !hasRead(circle, b, me)) {
      notify('아직 읽지 않은 도서입니다.\n자기 차례에 읽은 도서의 게시판만 볼 수 있어요.');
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
            {/* 아카이브룸(종료된 교환독서)에는 새 대화·공지가 없으니 채팅·공지 아이콘을 숨긴다 */}
            {!archived && (
              <Pressable
                onPress={() => router.push(`/chat/${circle.id}`)}
                hitSlop={6}
                style={styles.iconBtn}
                accessibilityLabel="채팅방"
              >
                <Icon shadow name="chat-outline" size={27} color={colors.white2} strokeWidth={2} />
                {!!me && unreadCount(circle.id, me) > 0 && <View style={styles.chatDot} />}
              </Pressable>
            )}
            {!archived && (
              <Pressable
                onPress={() => router.push(`/notice/${circle.id}`)}
                hitSlop={6}
                style={styles.iconBtn}
                accessibilityLabel="공지사항·교환 일정"
              >
                <Icon shadow name="notice" size={27} color={colors.white2} strokeWidth={2} />
              </Pressable>
            )}
            <Pressable
              onPress={() =>
                // 서클 메뉴 (팝업메뉴창 54:6957): 관리자는 전체, 멤버는 펜 설정 · 서클 정보 보기만
                showDialog({
                  title: circle.name,
                  actions: archived
                    ? [
                        { label: '서클 정보 보기', onPress: () => router.push(`/circle/info/${circle.id}`) },
                        { label: '닫기', tone: 'cancel' as const },
                      ]
                    : [
                        ...(admin
                          ? [{ label: '서클 이름 / 커버 설정', onPress: () => router.push(`/circle/edit/${circle.id}`) }]
                          : []),
                        { label: '펜 설정', onPress: () => router.push(`/circle/pen/${circle.id}`) },
                        // 1차 교환 전까지는 내가 고른 책을 바꿀 수 있다 (도서 변경은 이 메뉴에서만)
                        ...(myBook && circle.round <= 1
                          ? [
                              {
                                label: '도서 변경하기',
                                onPress: () => router.push({ pathname: '/book/change/[bookId]', params: { bookId: myBook.id } }),
                              },
                            ]
                          : []),
                        ...(admin ? [{ label: '교환 순서 설정', onPress: () => router.push(`/circle/order/${circle.id}`) }] : []),
                        // 관리자만: 직전 교환 취소하기 (한 회차 되돌리고 그 교환일도 지운다)
                        ...(admin && circle.round > 1 && !circle.readingDone
                          ? [
                              {
                                label: '직전 교환 취소하기',
                                onPress: () =>
                                  confirmAsk(
                                    '직전 교환을 취소할까요?',
                                    `${circle.round}차 교환을 취소하고 도서를 ${circle.round - 1}차 차례로 되돌려요.`,
                                    '교환 취소하기',
                                    () => {
                                      const r = circle.round;
                                      setRound(circle.id, r - 1);
                                      removeExchange(circle.id, r);
                                      addSystem(
                                        circle.id,
                                        `관리자가 ${r}차 교환을 취소했어요. 교환일을 다시 정할 때까지 ${r - 1}차로 읽어요.`,
                                      );
                                    },
                                    'danger',
                                  ),
                              },
                            ]
                          : []),
                        { label: '서클 정보 보기', onPress: () => router.push(`/circle/info/${circle.id}`) },
                        ...(admin
                          ? [
                              {
                                label: '서클 해체하기',
                                tone: 'danger' as const,
                                onPress: () =>
                                  confirmAsk(
                                    '서클을 해체할까요?',
                                    `${circle.name} 서클이 홈에서 사라지고 다시 되돌릴 수 없어요.`,
                                    '해체하기',
                                    () => {
                                      // 먼저 홈으로 나간 뒤, 서클과 딸린 기록(게시물·답글·채팅·리포트·공지·교환일)을 모두 지운다
                                      const { id, bookIds } = circle;
                                      router.replace('/home');
                                      setTimeout(() => {
                                        purgePosts(id, bookIds);
                                        purgeChat(id);
                                        purgeReports(id);
                                        removeCircle(id);
                                      }, 0);
                                    },
                                    'danger',
                                  ),
                              },
                            ]
                          : []),
                        { label: '닫기', tone: 'cancel' as const },
                      ],
                })
              }
              hitSlop={6}
              style={styles.iconBtn}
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
        {/* 교환 차수: 특정 도서의 라벨로 읽히지 않도록 링 한가운데에, 버튼처럼 보이지 않게 글자만 */}
        <View
          style={[styles.roundCenter, { top: ring.cy - 30 * s, height: 60 * s }]}
          pointerEvents="none"
          accessibilityRole="text"
          accessibilityLabel={waitingEnd ? '교환 완료' : `지금 교환 ${circle.round}차`}
        >
          {/* 초대한 멤버가 아직 참여하지 않았어도 서클을 만들면 1차 교환이 바로 진행 중 */}
          <Txt variant="caption" color={colors.gray}>
            {waitingEnd ? '모든 교환' : '지금 교환'}
          </Txt>
          <Txt variant="headerBold" color={colors.ink}>
            {waitingEnd ? '완료' : `${circle.round}차`}
          </Txt>
        </View>

        <Svg width={W} height={fy(720)} style={StyleSheet.absoluteFill} pointerEvents="none">
          <Circle
            cx={ring.cx}
            cy={ring.cy}
            r={ring.outer - ring.width / 2}
            stroke={colors.ring}
            strokeWidth={ring.width}
            fill="none"
          />
        </Svg>

        {seats.map((memberId, i) => {
          const holder = memberById(memberId);
          // 마지막 교환까지 끝나면 도서가 처음 고른 멤버에게 돌아간다
          const b = waitingEnd
            ? books.find((x) => circle.bookIds.includes(x.id) && x.holders[0] === memberId)
            : bookHeldBy(circle, memberId);
          const slot = slots[i];
          const name = nameIn(memberId, circle.id);
          // 내 이름표를 누르면 펜 설정
          const chip = (
            <Pressable
              onPress={() => memberId === me && router.push(`/circle/pen/${circle.id}`)}
              disabled={memberId !== me}
              accessibilityRole={memberId === me ? 'button' : undefined}
              accessibilityLabel={memberId === me ? `${name}, 내 펜 색 바꾸기` : name}
              style={[
                styles.chip,
                {
                  backgroundColor: circle.pendingIds?.includes(memberId) ? colors.gray : penColor(holder.id, circle.id),
                  width: 81 * s * Math.max(k, 0.9),
                  height: 27 * s,
                  borderRadius: 17 * s,
                },
              ]}
            >
              <Txt
                variant="small"
                color={circle.pendingIds?.includes(memberId) ? colors.white2 : inkOn(penColor(holder.id, circle.id))}
                style={{ fontFamily: fonts.medium }}
                numberOfLines={1}
              >
                {name}
              </Txt>
            </Pressable>
          );
          if (!b) {
            // 새로 만든 서클에서 아직 참여·도서 설정을 안 한 멤버: 표지 자리를 비워 둔다
            return (
              <View key={memberId} style={[styles.bookSlot, { left: slot.x * s, top: fy(slot.y), width: book.w, gap: 14 * s }]}>
                <View style={[styles.emptyBook, { width: book.w, height: book.h }]}>
                  <Txt variant="caption" color={colors.gray} style={{ textAlign: 'center' }}>
                    {circle.pendingIds?.includes(memberId) ? '참여 대기 중' : '도서 설정 전'}
                  </Txt>
                </View>
                {chip}
              </View>
            );
          }
          const locked = !!me && !hasRead(circle, b, me);
          return (
            <View key={memberId} style={[styles.bookSlot, { left: slot.x * s, top: fy(slot.y), width: book.w, gap: 14 * s }]}>
              {/* 표지만 누를 수 있고 이름표는 누르지 않는다 */}
              <Pressable
                onPress={() => openBook(b)}
                style={({ pressed }) => [styles.coverShadow, pressed && { opacity: 0.85 }]}
                accessibilityRole="button"
                accessibilityLabel={`${b.title} 게시판 열기, ${name} 차례${locked ? ', 아직 읽지 않은 도서' : ''}`}
              >
                <Image source={bookCover(b)} style={{ width: book.w, height: book.h }} resizeMode="cover" />
              </Pressable>
              {chip}
            </View>
          );
        })}

        {/* 화살표는 도서 위에 그려서 가려지지 않게 */}
        <Svg width={W} height={fy(720)} style={StyleSheet.absoluteFill} pointerEvents="none">
          {ticks.map((t) => {
            const l = 6.5 * s;
            return (
              <Path
                key={t.rot}
                // 꺾쇠 무게중심이 (0,0)에 오도록 반 칸 옮겨 그린다
                d={`M${-1.5 * l} ${-0.5 * l} L${0.5 * l} ${-0.5 * l} L${0.5 * l} ${1.5 * l}`}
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
          {circle.pendingIds?.length ? (
            <Pressable
              onPress={() =>
                confirmAsk(
                  '초대한 멤버가 아직 참여하지 않았어요',
                  `${circle.pendingIds!.map((id) => nameIn(id)).join(', ')}님이 초대를 수락하고 도서를 고르면 교환독서가 시작돼요.\n서버가 없는 시연 버전이라 지금 모두 참여한 상태로 만들 수 있어요.`,
                  '모두 참여시키기',
                  () => joinAll(circle.id),
                )
              }
              style={[styles.demoBtn, { height: 51 * s }]}
              accessibilityRole="button"
            >
              <Txt variant="bodyBold" color={colors.main}>
                시연: 초대한 멤버 모두 참여시키기
              </Txt>
            </Pressable>
          ) : (
            <CircleActionButton circle={circle} height={51 * s} />
          )}
        </View>
      </ScrollView>
      {toast && (
        <View style={[styles.toast, { bottom: insets.bottom + 60 }]} pointerEvents="none">
          <Txt variant="small" color={colors.white2}>
            새 서클이 생성되었습니다.
          </Txt>
        </View>
      )}
    </Paper>
  );
}

const styles = StyleSheet.create({
  // 안 읽은 채팅 빨간 점
  chatDot: { position: 'absolute', top: -1, right: -2, width: 9, height: 9, borderRadius: 5, backgroundColor: '#E5484D' },
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: 'rgba(63, 58, 51, 0.8)',
    zIndex: 50,
  },
  // 아이콘마다 같은 크기의 칸(30×30)에 가운데 두고 칸 사이를 같게 → 모양이 달라도 간격이 일정해 보인다
  icons: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBtn: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  roundCenter: { position: 'absolute', left: 0, right: 0, alignItems: 'center', justifyContent: 'center', gap: 2 },
  bookSlot: { position: 'absolute', alignItems: 'center' },
  emptyBook: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.gray,
    backgroundColor: 'rgba(251,250,250,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 7,
    backgroundColor: colors.white2,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 0 },
    elevation: 2,
  },
  coverShadow: {
    shadowColor: '#000',
    shadowOpacity: 0.32,
    shadowRadius: 13,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  chip: { alignItems: 'center', justifyContent: 'center' },
});
