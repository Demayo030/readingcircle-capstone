import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Carousel } from '@/components/Carousel';
import { useFrame, useScale } from '@/components/Frame';
import { Icon } from '@/components/Icon';
import { notify } from '@/components/notify';
import { Paper } from '@/components/Paper';
import { ArrivalPopup } from '@/components/ReportView';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { coverImages, images } from '@/data/assets';
import { circleStatus, reportReady, useReports } from '@/data/reportStore';
import { bookById, circles, memberById } from '@/data/seed';
import { useMe, useStore } from '@/data/store';
import type { Circle } from '@/data/types';
import { colors, radius, shadow } from '@/theme/tokens';

/** 홈 (전원도서설정완료_홈, 15:15693) */
export default function Home() {
  const sw = useScale();
  const insets = useSafeAreaInsets();
  const { height } = useFrame();
  // 세로가 짧은 폰에서도 표지·멤버 색상이 하단 시트 위에 다 보이도록 세로 기준으로도 맞춘다
  const s = Math.min(sw, (height - insets.top - insets.bottom - 60 - 92 - 24) / 717);
  const me = useMe();
  const { logout } = useStore();
  const { reports, markSeen } = useReports();
  // 리포트가 도착했는데 아직 팝업을 안 본 서클 (리포트확인1)
  const arrived = circles.find((c) => me && reportReady(reports[c.id], c.memberIds) && !reports[c.id]?.seen?.includes(me));
  const { width } = useFrame();
  // 리포트까지 제출한 서클은 홈에서 빠지고 완료된 교환독서로 간다
  const visible = circles.filter((c) => circleStatus(reports, c.id, me) !== 'submitted');

  const coverW = 316 * s;
  const gap = 37 * s;
  const [index, setIndex] = useState(0);

  return (
    <Paper>
      <TopBar
        tone="clear"
        onBack={() => {
          logout();
          router.replace('/login');
        }}
      />
      <ScrollView contentContainerStyle={{ paddingBottom: 110 + insets.bottom }} showsVerticalScrollIndicator={false}>
        <View style={styles.headRow}>
          <Txt variant="logo" style={{ fontSize: 32 * s, lineHeight: 40 * s }}>
            {'Reading\nCircle'}
          </Txt>
          <View style={styles.headIcons}>
            <Pressable onPress={() => notify('새 서클 만들기는 다음 단계에서 연결돼요.')} hitSlop={8} accessibilityLabel="새 서클 만들기">
              <Icon name="plus" size={38 * s} color={colors.black} strokeWidth={2.2} />
            </Pressable>
            <Pressable onPress={() => notify('알림은 다음 단계에서 연결돼요.')} hitSlop={8} accessibilityLabel="알림">
              <Icon name="bell" size={42 * s} color={colors.black} />
            </Pressable>
            <Pressable onPress={() => notify(`${me ? memberById(me).name : ''}님의 마이페이지는 다음 단계에서 연결돼요.`)} accessibilityLabel="마이페이지">
              <View
                style={[
                  styles.profile,
                  { width: 43 * s, height: 43 * s, borderRadius: 22 * s },
                  me && { borderWidth: 3, borderColor: memberById(me).color },
                ]}
              />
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
            onPressActive={(c) => router.push(circleStatus(reports, c.id, me) === 'needsReport' ? `/report/${c.id}` : `/circle/${c.id}`)}
            itemLabel={(c) =>
              `${c.name} 서클 열기${circleStatus(reports, c.id, me) === 'needsReport' ? ', 교환독서가 종료되어 리포트 작성이 필요해요' : ''}`
            }
            renderItem={(c) => <CircleCard circle={c} s={s} alert={circleStatus(reports, c.id, me) === 'needsReport'} />}
          />
        </View>
      </ScrollView>

      <Pressable
        onPress={() => router.push('/completed')}
        style={[styles.sheet, { paddingBottom: insets.bottom + 22, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet }]}
        accessibilityRole="button"
        accessibilityLabel="완료된 교환독서 확인"
      >
        <Icon name="chevron-up" size={16} color={colors.white} />
        <Txt variant="caption" color={colors.white} style={styles.sheetText}>
          {'스와이프하여\n완료된 교환독서 확인'}
        </Txt>
      </Pressable>

      {arrived && me && (
        <ArrivalPopup
          circle={arrived}
          onClose={() => markSeen(arrived.id, me)}
          onConfirm={() => {
            markSeen(arrived.id, me);
            router.push('/completed');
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
        <Image source={images.circleCover} style={{ width: coverW, height: coverH }} resizeMode="cover" />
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
              backgroundColor: memberById(id).color,
              marginLeft: i === 0 ? 0 : -10.3 * s,
            }}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingTop: 10,
    backgroundColor: colors.main,
    ...Platform.select({ default: { shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 4, shadowOffset: { width: 0, height: -4 } } }),
  },
  sheetText: { textAlign: 'center', marginTop: 2, lineHeight: 17 },
});
