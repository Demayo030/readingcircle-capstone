import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Carousel } from '@/components/Carousel';
import { Avatar } from '@/components/AuthParts';
import { CompletedSheet } from '@/components/CompletedSheet';
import { useFrame, useScale } from '@/components/Frame';
import { Icon } from '@/components/Icon';
import { showDialog } from '@/components/Dialog';
import { notify } from '@/components/notify';
import { Paper } from '@/components/Paper';
import { ArrivalPopup } from '@/components/ReportView';
import { TOP_BAR_HEIGHT, TopBar } from '@/components/TopBar';
import { Tutorial } from '@/components/Tutorial';
import { Txt } from '@/components/Txt';
import { circleArt, coverImages } from '@/data/assets';
import { parseDate, penColor, useClub } from '@/data/clubStore';
import { useAuth } from '@/data/authStore';
import { circleStatus, reportReady, useReports } from '@/data/reportStore';
import { bookById, memberById } from '@/data/seed';
import { useCircles, useMe, useStore } from '@/data/store';
import type { Circle } from '@/data/types';
import { colors, shadow } from '@/theme/tokens';

const memberName = (id: Parameters<typeof memberById>[0]) => memberById(id).name;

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
  const { signOut, data: auth, dismissTutorial } = useAuth();
  // 튜토리얼에서 + 버튼 위치를 강조하기 위한 레이아웃 값
  const [rowY, setRowY] = useState(0);
  const [icons, setIcons] = useState({ x: 0, y: 0 });
  const [plus, setPlus] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const { reports, markSeen } = useReports();
  // 리포트가 도착했는데 아직 팝업을 안 본 서클 (리포트확인1)
  const arrived = circles.find((c) => me && reportReady(reports[c.id], c.memberIds) && !reports[c.id]?.seen?.includes(me));
  const { width } = useFrame();
  // 리포트까지 제출한 서클은 홈에서 빠지고 완료된 교환독서로 간다
  const visible = circles.filter((c) => circleStatus(reports, c.id, me) !== 'submitted');

  const coverW = 316 * s;
  const gap = 37 * s;
  const [index, setIndex] = useState(0);
  const { schedules, joinAll } = useClub();
  const { nextRound } = useStore();

  // 새 서클을 만들고 돌아오면 '새 서클이 생성되었습니다.' (새서클생성완료 104:10363)
  const { created } = useLocalSearchParams<{ created?: string }>();
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => {
    if (!created) return;
    const i = visible.findIndex((c) => c.id === created);
    const t1 = setTimeout(() => {
      if (i >= 0) setIndex(i);
      setToast('새 서클이 생성되었습니다.');
    }, 0);
    const t2 = setTimeout(() => setToast(null), 2600);
    router.setParams({ created: undefined });
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [created]);

  // 공지사항에서 정한 교환일이 지나면 책이 자동으로 다음 차례로 넘어간다
  useEffect(() => {
    const now = Date.now();
    const moved: string[] = [];
    for (const c of circles) {
      const ex = schedules[c.id]?.find((x) => x.round === c.round + 1);
      if (ex && parseDate(ex.date, ex.time).getTime() <= now) {
        nextRound(c.id);
        moved.push(`${c.name} ${ex.round}차`);
      }
    }
    if (moved.length) notify(`교환일이 지났어요\n${moved.join(', ')} 교환이 시작돼 책이 다음 차례로 넘어갔어요.`);
  }, [circles, schedules, nextRound]);

  const openCircle = (c: Circle) => {
    // 새로 만든 서클: 초대한 멤버가 아직 참여하지 않았다
    if (c.pendingIds?.length) {
      showDialog({
        title: `${c.name} 참여 대기 중`,
        message: `${c.pendingIds.map((id) => memberName(id)).join(', ')}님이 초대를 수락하고 책을 고르면 교환독서가 시작돼요.\n서버가 없는 시연 버전이라 아래 버튼으로 모두 참여한 상태로 만들 수 있어요.`,
        actions: [
          {
            label: '시연: 모두 참여시키기',
            tone: 'primary',
            onPress: () => {
              joinAll(c.id);
              router.push(`/circle/${c.id}`);
            },
          },
          { label: '닫기', tone: 'cancel' },
        ],
      });
      return;
    }
    router.push(circleStatus(reports, c.id, me) === 'needsReport' ? `/report/${c.id}` : `/circle/${c.id}`);
  };

  return (
    <Paper>
      <TopBar
        tone="clear"
        onBack={() => {
          signOut();
          router.replace('/login');
        }}
      />
      <ScrollView contentContainerStyle={{ paddingBottom: 110 + insets.bottom }} showsVerticalScrollIndicator={false}>
        <View style={styles.headRow} onLayout={(e) => setRowY(e.nativeEvent.layout.y)}>
          <Txt variant="logo" style={{ fontSize: 32, lineHeight: 40 }}>
            {'Reading\nCircle'}
          </Txt>
          <View style={styles.headIcons} onLayout={(e) => setIcons(e.nativeEvent.layout)}>
            <Pressable
              onPress={() => router.push('/new-circle')}
              onLayout={(e) => setPlus(e.nativeEvent.layout)}
              hitSlop={8}
              accessibilityLabel="새 서클 만들기"
            >
              <Icon name="plus" size={38 * s} color={colors.black} strokeWidth={2.2} />
            </Pressable>
            <Pressable onPress={() => router.push('/notifications')} hitSlop={8} accessibilityLabel="알림">
              <Icon name="bell" size={42 * s} color={colors.black} />
            </Pressable>
            <Pressable onPress={() => router.push('/mypage')} accessibilityLabel="마이페이지">
              {me ? (
                <Avatar id={me} size={43 * s} border={3} />
              ) : (
                <View style={[styles.profile, { width: 43 * s, height: 43 * s, borderRadius: 22 * s }]} />
              )}
            </Pressable>
          </View>
        </View>

        {/* 진행 중인 교환독서가 여러 개면 옆으로 넘긴다 (손을 떼면 가운데에 딱 멈춤) */}
        <View style={{ marginTop: 58 * s }}>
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
            renderItem={(c) => <CircleCard circle={c} s={s} alert={circleStatus(reports, c.id, me) === 'needsReport'} />}
          />
        </View>

      </ScrollView>

      {toast && (
        <View style={[styles.toast, { bottom: insets.bottom + 120 }]} pointerEvents="none">
          <Txt variant="small" color={colors.white}>
            {toast}
          </Txt>
        </View>
      )}
      <CompletedSheet open={sheetOpen} onOpenChange={setSheetOpen} />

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
      {auth.tutorialPending && plus && (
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
  return (
    <View style={[styles.coverWrap, { width: coverW }]}>
      <View style={[shadow.cover, { width: coverW, height: coverH, backgroundColor: '#fff' }]}>
        <Image source={circleArt(circle)} style={{ width: coverW, height: coverH }} resizeMode="cover" />
        <View
          style={[
            styles.miniCard,
            { left: 197 * s, top: 335 * s, width: 111 * s, height: 94 * s, borderRadius: 8 * s },
          ]}
        >
          {circle.bookIds.map((id, i) => {
            const b = bookById(id)!;
            return (
              <Image
                key={id}
                source={coverImages[b.cover]}
                style={[
                  styles.miniCover,
                  { width: mini.w, height: mini.h, left: (9 + (3 - i) * 12) * s, top: 7 * s },
                ]}
              />
            );
          })}
        </View>
        {alert && (
          <View
            style={[styles.alertDot, { width: dot, height: dot, borderRadius: dot / 2, top: -dot / 3, right: -dot / 3 }]}
          />
        )}
      </View>

      <Txt variant="title" color={colors.ink} style={{ marginTop: 31 * s }}>
        {circle.name}
      </Txt>
      <Txt variant="light15" color={colors.ink} style={{ marginTop: 6 }}>
        {circle.date}
      </Txt>
      <View style={[styles.dots, { marginTop: 12 * s }]}>
        {circle.memberIds.map((id, i) => (
          <View
            key={id}
            style={{
              width: 34 * s,
              height: 34 * s,
              borderRadius: 17 * s,
              backgroundColor: circle.pendingIds?.includes(id) ? colors.grayAvatar : penColor(id, circle.id),
              marginLeft: i === 0 ? 0 : -10.3 * s,
            }}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
  profile: { backgroundColor: colors.grayAvatar },
  coverWrap: { alignItems: 'center' },
  miniCard: { position: 'absolute', backgroundColor: colors.white },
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
