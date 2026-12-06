import { router } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CompletedSheet } from '@/components/CompletedSheet';
import { useFrame, useScale } from '@/components/Frame';
import { Icon } from '@/components/Icon';
import { notify } from '@/components/notify';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { coverImages, images } from '@/data/assets';
import { bookById, circles, memberById } from '@/data/seed';
import { useMe, useStore } from '@/data/store';
import { colors, shadow } from '@/theme/tokens';

/** 홈 (전원도서설정완료_홈, 15:15693) */
export default function Home() {
  const sw = useScale();
  const insets = useSafeAreaInsets();
  const { height } = useFrame();
  // 세로가 짧은 폰에서도 표지·멤버 색상이 하단 시트 위에 다 보이도록 세로 기준으로도 맞춘다
  const s = Math.min(sw, (height - insets.top - insets.bottom - 60 - 92 - 24) / 717);
  const me = useMe();
  const { logout } = useStore();
  const circle = circles[0];

  const coverW = 316 * s;
  const coverH = 438 * s;
  const mini = { w: 57 * s, h: 80 * s };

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

      <CompletedSheet />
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
});
