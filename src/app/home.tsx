import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/AuthParts';
import { useFrame, useScale } from '@/components/Frame';
import { Icon } from '@/components/Icon';
import { notify } from '@/components/notify';
import { Paper } from '@/components/Paper';
import { TOP_BAR_HEIGHT, TopBar } from '@/components/TopBar';
import { Tutorial } from '@/components/Tutorial';
import { Txt } from '@/components/Txt';
import { coverImages, images } from '@/data/assets';
import { bookById, circles, memberById } from '@/data/seed';
import { useAuth } from '@/data/authStore';
import { useMe } from '@/data/store';
import { colors, radius, shadow } from '@/theme/tokens';

/** 홈 (전원도서설정완료_홈, 15:15693) */
export default function Home() {
  const sw = useScale();
  const insets = useSafeAreaInsets();
  const { height } = useFrame();
  // 세로가 짧은 폰에서도 표지·멤버 색상이 하단 시트 위에 다 보이도록 세로 기준으로도 맞춘다
  const s = Math.min(sw, (height - insets.top - insets.bottom - 60 - 92 - 24) / 717);
  const me = useMe();
  const { signOut, data: auth, dismissTutorial } = useAuth();
  // 튜토리얼에서 + 버튼 위치를 강조하기 위한 레이아웃 값
  const [rowY, setRowY] = useState(0);
  const [icons, setIcons] = useState({ x: 0, y: 0 });
  const [plus, setPlus] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const circle = circles[0];

  const coverW = 316 * s;
  const coverH = 438 * s;
  const mini = { w: 57 * s, h: 80 * s };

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
          <Txt variant="logo" style={{ fontSize: 32 * s, lineHeight: 40 * s }}>
            {'Reading\nCircle'}
          </Txt>
          <View style={styles.headIcons} onLayout={(e) => setIcons(e.nativeEvent.layout)}>
            <Pressable
              onPress={() => notify('새 서클 만들기는 다음 단계에서 연결돼요.')}
              onLayout={(e) => setPlus(e.nativeEvent.layout)}
              hitSlop={8}
              accessibilityLabel="새 서클 만들기"
            >
              <Icon name="plus" size={38 * s} color={colors.black} strokeWidth={2.2} />
            </Pressable>
            <Pressable onPress={() => notify('알림은 다음 단계에서 연결돼요.')} hitSlop={8} accessibilityLabel="알림">
              <Icon name="bell" size={42 * s} color={colors.black} />
            </Pressable>
            <Pressable onPress={() => notify(`${me ? memberById(me).name : ''}님의 마이페이지는 다음 단계에서 연결돼요.`)} accessibilityLabel="마이페이지">
              {me ? (
                <Avatar id={me} size={43 * s} border={3} />
              ) : (
                <View style={[styles.profile, { width: 43 * s, height: 43 * s, borderRadius: 22 * s }]} />
              )}
            </Pressable>
          </View>
        </View>

        <Pressable
          onPress={() => router.push(`/circle/${circle.id}`)}
          style={({ pressed }) => [styles.coverWrap, { marginTop: 68 * s }, pressed && { opacity: 0.9 }]}
          accessibilityRole="button"
          accessibilityLabel={`${circle.name} 서클 열기`}
        >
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
        </Pressable>
      </ScrollView>

      <Pressable
        onPress={() => notify('완료된 교환독서는 다음 단계에서 연결돼요.')}
        style={[styles.sheet, { paddingBottom: insets.bottom + 22, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet }]}
        accessibilityRole="button"
        accessibilityLabel="완료된 교환독서 확인"
      >
        <Icon name="chevron-up" size={16} color={colors.white} />
        <Txt variant="caption" color={colors.white} style={styles.sheetText}>
          {'스와이프하여\n완료된 교환독서 확인'}
        </Txt>
      </Pressable>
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
