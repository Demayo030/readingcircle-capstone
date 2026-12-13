import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Carousel } from '@/components/Carousel';
import { Avatar } from '@/components/AuthParts';
import { CompletedSheet } from '@/components/CompletedSheet';
import { InvitePopup } from '@/components/InvitePopup';
import { useFrame, useScale } from '@/components/Frame';
import { Icon } from '@/components/Icon';
import { Paper } from '@/components/Paper';
import { ArrivalPopup } from '@/components/ReportView';
import { TOP_BAR_HEIGHT, TopBar } from '@/components/TopBar';
import { Tutorial } from '@/components/Tutorial';
import { Txt } from '@/components/Txt';
import { circleArt, bookCover } from '@/data/assets';
import { useClub } from '@/data/clubStore';
import { useAuth } from '@/data/authStore';
import { useChat } from '@/data/chatStore';
import { circleStatus, reportReady, useReports } from '@/data/reportStore';
import { bookById, bookHeldBy } from '@/data/seed';
import { useNotiList } from '@/data/notiList';
import { useCircles, useMe } from '@/data/store';
import type { Circle } from '@/data/types';
import { colors, shadow } from '@/theme/tokens';

/** 홈 (전원도서설정완료_홈, 15:15693) */
export default function Home() {
  const sw = useScale();
  const insets = useSafeAreaInsets();
  // 세로가 짧은 폰에서도 표지·멤버 색상·회차 버튼이 하단 시트 위에 다 보이도록 세로 기준으로도 맞춘다
  // Figma 비율 그대로(폭 기준). 세로가 모자라면 줄이지 않고 스크롤한다.
  const s = sw;
  const circles = useCircles();
  const [sheetOpen, setSheetOpen] = useState(false);
  const me = useMe();
  const { data: auth, dismissTutorial } = useAuth();
  const { unreadCount } = useChat();
  // 튜토리얼에서 + 버튼 위치를 강조하기 위한 레이아웃 값
  const [rowY, setRowY] = useState(0);
  const [icons, setIcons] = useState({ x: 0, y: 0 });
  const [plus, setPlus] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const { reports, markSeen } = useReports();
  const { unseen } = useNotiList();
  // 리포트가 도착했는데 아직 팝업을 안 본 서클 (리포트확인1)
  const arrived = circles.find(
    (c) =>
      !!me &&
      c.memberIds.includes(me) &&
      !c.pendingIds?.includes(me) &&
      reportReady(reports[c.id], c.memberIds) &&
      !reports[c.id]?.seen?.includes(me),
  );
  const { width } = useFrame();
  // 리포트까지 제출한 서클은 홈에서 빠지고 완료된 교환독서로 간다
  const visible = circles.filter(
    (c) => !!me && c.memberIds.includes(me) && !c.pendingIds?.includes(me) && circleStatus(reports, c.id, me) !== 'submitted',
  );
  // 초대받았지만 아직 참여하지 않은 서클: 홈에 처음 들어올 때 초대 팝업 (서클참여하기_팝업 15:12330)
  const { inviteSeen, seeInvite, exchanged } = useClub();
  const { invite: inviteParam } = useLocalSearchParams<{ invite?: string }>();
  const invites = circles.filter((c) => !!me && c.pendingIds?.includes(me));
  const [closedInvite, setClosedInvite] = useState<string | null>(null);
  const inviteCircle =
    invites.find((c) => c.id === inviteParam && closedInvite !== c.id) ??
    invites.find((c) => !!me && !inviteSeen[c.id]?.includes(me) && closedInvite !== c.id);

  const coverW = 316 * s;
  const gap = 37 * s;
  const [index, setIndex] = useState(0);

  // 새 서클을 만들고 돌아오면 '새 서클이 생성되었습니다.' (새서클생성완료 104:10363)
  const { created, joined } = useLocalSearchParams<{ created?: string; joined?: string }>();
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => {
    if (!created) return;
    const i = visible.findIndex((c) => c.id === created);
    const t = setTimeout(() => {
      if (i >= 0) setIndex(i);
      setToast('새 서클이 생성되었습니다.');
    }, 0);
    router.setParams({ created: undefined });
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [created]);
  // 초대받은 서클에 참여하고 돌아오면 '서클에 참여했습니다' (서클참여완료 15:13917)
  useEffect(() => {
    if (!joined) return;
    const c = circles.find((x) => x.id === joined);
    const t = setTimeout(() => {
      const i = visible.findIndex((x) => x.id === joined);
      if (i >= 0) setIndex(i);
      setToast(`‘${c?.name ?? ''}' 서클에 참여했습니다.`);
    }, 0);
    router.setParams({ joined: undefined });
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [joined]);
  // 토스트는 1초만 보이고 사라진다
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1000);
    return () => clearTimeout(t);
  }, [toast]);

  const openCircle = (c: Circle) => {
    router.push(circleStatus(reports, c.id, me) === 'needsReport' ? `/report/${c.id}` : `/circle/${c.id}`);
  };

  // 로그인하지 않은 채 들어오면 로그인 화면으로
  if (!me) return <Redirect href="/login" />;

  return (
    <Paper>
      {/* 홈에는 뒤로가기 없음 (로그아웃은 마이페이지에서) */}
      <TopBar tone="clear" onBack={null} />
      <ScrollView contentContainerStyle={{ paddingBottom: 110 + insets.bottom }} showsVerticalScrollIndicator={false}>
        <View style={styles.headRow} onLayout={(e) => setRowY(e.nativeEvent.layout.y)}>
          <Txt variant="logo" style={{ fontSize: 32, lineHeight: 40 }}>
            {'Reading\nCircle'}
          </Txt>
          <View style={styles.headIcons} onLayout={(e) => setIcons(e.nativeEvent.layout)}>
            <Pressable
              onPress={() => {
                if (auth.tutorialPending) dismissTutorial();
                router.push('/new-circle');
              }}
              onLayout={(e) => setPlus(e.nativeEvent.layout)}
              hitSlop={8}
              accessibilityLabel="새 서클 만들기"
            >
              <Icon name="plus" size={38 * s} color={colors.black} strokeWidth={2.2} />
            </Pressable>
            <Pressable
              onPress={() => router.push('/notifications')}
              hitSlop={8}
              accessibilityLabel={unseen.length ? `알림, 확인하지 않은 알림 ${unseen.length}개` : '알림'}
            >
              <Icon name="bell" size={42 * s} color={colors.black} />
              {unseen.length > 0 && (
                <View style={[styles.badge, { width: 11 * s, height: 11 * s, borderRadius: 6 * s, top: 4 * s, right: 5 * s }]} />
              )}
            </Pressable>
            <Pressable onPress={() => router.push('/mypage')} accessibilityLabel="마이페이지">
              {me ? (
                <Avatar id={me} size={43 * s} ring={false} color={colors.grayMid} withDefault />
              ) : (
                <View style={[styles.profile, { width: 43 * s, height: 43 * s, borderRadius: 22 * s }]} />
              )}
            </Pressable>
          </View>
        </View>

        {/* 진행 중인 교환독서가 여러 개면 옆으로 넘긴다 (손을 떼면 가운데에 딱 멈춤) */}
        <View style={{ marginTop: 26 * s }}>
          {visible.length === 0 ? (
            // 첫접속 홈 (104:9956): 아직 서클이 없을 때
            <Pressable
              onPress={() => {
                if (auth.tutorialPending) dismissTutorial();
                router.push('/new-circle');
              }}
              style={[styles.emptyCard, { width: coverW, height: 451 * s }]}
              accessibilityRole="button"
              accessibilityLabel="새 서클 만들기"
            >
              <Txt variant="small" color={colors.gray} style={{ textAlign: 'center', lineHeight: 20 }}>
                {'아직 만들어진 교환독서 서클이 없어요.\n새 서클을 만들어 보세요!'}
              </Txt>
            </Pressable>
          ) : (
            <Carousel
              items={visible}
              index={Math.min(index, Math.max(0, visible.length - 1))}
              onIndex={setIndex}
              width={width}
              itemWidth={coverW}
              gap={gap}
              onPressActive={openCircle}
              itemLabel={(c) =>
                `${c.name} 서클 열기${circleStatus(reports, c.id, me) === 'needsReport' ? ', 교환독서가 종료되어 리포트 작성이 필요해요' : ''}`
              }
              renderItem={(c) => (
                <CircleCard
                  circle={c}
                  s={s}
                  // 리포트를 써야 하거나 안 읽은 채팅이 있으면 빨간 점
                  alert={
                    circleStatus(reports, c.id, me) === 'needsReport' ||
                    (!!me &&
                      !reports[c.id] &&
                      (unreadCount(c.id, me) > 0 || (!!exchanged[c.id] && !exchanged[c.id].seen.includes(me))))
                  }
                />
              )}
            />
          )}
        </View>
      </ScrollView>

      {toast && (
        <View style={[styles.toast, { bottom: insets.bottom + 120 }]} pointerEvents="none">
          <Txt variant="small" color={colors.white2}>
            {toast}
          </Txt>
        </View>
      )}
      <CompletedSheet open={sheetOpen} onOpenChange={setSheetOpen} />
      {inviteCircle && me && !auth.tutorialPending && (
        <InvitePopup
          circle={inviteCircle}
          onClose={() => {
            seeInvite(inviteCircle.id, me);
            setClosedInvite(inviteCircle.id);
            if (inviteParam) router.setParams({ invite: undefined });
          }}
        />
      )}

      {arrived && me && (
        <ArrivalPopup
          circle={arrived}
          onClose={() => markSeen(arrived.id, me)}
          onConfirm={() => {
            markSeen(arrived.id, me);
            setSheetOpen(true);
          }}
        />
      )}
      {auth.tutorialPending && visible.length === 0 && plus && (
        <Tutorial
          s={s}
          onClose={dismissTutorial}
          target={{
            x: icons.x + plus.x,
            y: insets.top + TOP_BAR_HEIGHT + rowY + icons.y + plus.y,
            w: plus.width,
            h: plus.height,
          }}
        />
      )}
    </Paper>
  );
}

/** 홈의 서클 표지 한 장. 교환독서가 종료돼 리포트를 써야 하면 오른쪽 위에 빨간 원 */
function CircleCard({ circle, s, alert }: { circle: Circle; s: number; alert: boolean }) {
  const coverW = 316 * s;
  const coverH = 438 * s;
  const mini = { w: 57 * s, h: 80 * s };
  const dot = 18 * s;
  const me = useMe();
  // 멤버 원은 내 것이 맨 앞(왼쪽)에, 다른 원보다 위로 오게
  const order = me && circle.memberIds.includes(me) ? [me, ...circle.memberIds.filter((x) => x !== me)] : circle.memberIds;
  return (
    <View style={[styles.coverWrap, { width: coverW }]}>
      <View style={[shadow.cover, { width: coverW, height: coverH, backgroundColor: '#fff' }]}>
        <Image source={circleArt(circle)} style={{ width: coverW, height: coverH }} resizeMode="cover" />
        <View style={[styles.miniCard, { left: 197 * s, top: 335 * s, width: 111 * s, height: 94 * s, borderRadius: 8 * s }]}>
          {/* 지금 내가 읽고 있는 도서가 맨 앞(맨 위)에 오도록 */}
          {(() => {
            const held = me ? bookHeldBy(circle, me)?.id : undefined;
            return held ? [...circle.bookIds.filter((x) => x !== held), held] : circle.bookIds;
          })().map((id, i, all) => {
            const b = bookById(id)!;
            // 책이 많으면 겹치는 간격을 줄여 카드 안에 다 들어가게
            const step = all.length > 1 ? Math.min(12, 36 / (all.length - 1)) : 0;
            return (
              <Image
                key={id}
                source={bookCover(b)}
                style={[
                  styles.miniCover,
                  { width: mini.w, height: mini.h, left: (9 + (all.length - 1 - i) * step) * s, top: 7 * s },
                ]}
              />
            );
          })}
        </View>
        {alert && (
          <View style={[styles.alertDot, { width: dot, height: dot, borderRadius: dot / 2, top: -dot / 3, right: -dot / 3 }]} />
        )}
      </View>

      <Txt variant="title" color={colors.ink} style={{ marginTop: 18 * s }}>
        {circle.name}
      </Txt>
      <Txt variant="light15" color={colors.ink} style={{ marginTop: 6 }}>
        {circle.date}
      </Txt>
      <View style={[styles.dots, { marginTop: 12 * s }]}>
        {order.map((id, i) => (
          <View key={id} style={{ zIndex: order.length - i, marginLeft: i === 0 ? 0 : -10.3 * s }}>
            {/* 멤버 프로필 사진 (아직 참여하지 않은 멤버는 흐리게) */}
            <View style={{ opacity: circle.pendingIds?.includes(id) ? 0.35 : 1 }}>
              <Avatar id={id} size={34 * s} ring border={1.5} color={colors.white2} />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyCard: {
    alignSelf: 'center',
    backgroundColor: colors.grayLight,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 4, height: 4 },
    elevation: 4,
  },
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: 'rgba(63, 58, 51, 0.8)',
    zIndex: 50,
  },
  headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  headIcons: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  profile: { backgroundColor: colors.grayMid },
  badge: { position: 'absolute', backgroundColor: colors.required, borderWidth: 1.5, borderColor: colors.white2 },
  coverWrap: { alignItems: 'center' },
  miniCard: { position: 'absolute', backgroundColor: colors.white2 },
  miniCover: {
    position: 'absolute',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 3,
    shadowOffset: { width: 1, height: 0 },
  },
  dots: { flexDirection: 'row' },
  alertDot: { position: 'absolute', backgroundColor: '#E5484D', borderWidth: 2, borderColor: colors.white2 },
});
