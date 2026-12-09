import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { PenPalette } from '@/components/ClubParts';
import { useScale } from '@/components/Frame';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { nameIn, penColor, useClub } from '@/data/clubStore';
import { useCircle, useMe } from '@/data/store';
import { colors, fonts } from '@/theme/tokens';

/**
 * 닉네임 / 펜 설정: 이 서클 안에서만 쓰는 이름과 펜 색.
 * 서클 ⋮ 메뉴 또는 서클 화면의 내 이름표를 눌러 들어온다.
 * 펜 색 부분은 새서클만들기_펜색깔설정(104:10262)과 같은 모양.
 */
export default function PenScreen() {
  const { circleId } = useLocalSearchParams<{ circleId: string }>();
  const circle = useCircle(circleId);
  const me = useMe();
  const s = useScale();
  const { setPen, setNick } = useClub();
  const [color, setColor] = useState(() => (me && circle ? penColor(me, circle.id) : null));
  const [nick, setNickText] = useState(() => (me && circle ? nameIn(me, circle.id) : ''));
  if (!circle || !me) return null;
  const taken = circle.memberIds.filter((id) => id !== me).map((id) => penColor(id, circle.id));

  return (
    <Paper>
      <TopBar
        title="닉네임 / 펜 설정"
        right={
          <Pressable
            onPress={() => {
              if (color) setPen(circle.id, me, color);
              if (nick.trim()) setNick(circle.id, me, nick);
              router.back();
            }}
            hitSlop={10}
            accessibilityRole="button"
          >
            <Txt variant="headerBold" color={colors.black}>
              완료
            </Txt>
          </Pressable>
        }
      />
      <View style={{ paddingHorizontal: 16, paddingTop: 40 * s }}>
        <Txt variant="title" color={colors.black}>
          {`‘${circle.name}'에서 쓸 닉네임`}
        </Txt>
        <View style={styles.nickRow}>
          <View style={[styles.chip, { backgroundColor: color ?? colors.main }]}>
            <Txt variant="small" color={colors.white2} numberOfLines={1}>
              {nick.trim() || '닉네임'}
            </Txt>
          </View>
          <TextInput
            value={nick}
            onChangeText={(t) => setNickText(t.slice(0, 10))}
            maxLength={10}
            placeholder="닉네임을 입력해주세요."
            placeholderTextColor={colors.gray}
            style={styles.input}
            accessibilityLabel="닉네임"
          />
          <Txt variant="caption" color={colors.gray}>{`${nick.length}/10`}</Txt>
        </View>
        <Txt variant="title" color={colors.black} style={{ lineHeight: 34, marginTop: 40 * s }}>
          {`‘${circle.name}' 교환독서를 진행하며\n사용할 나만의 대표 색상을 선택해주세요.`}
        </Txt>
        <View style={{ marginTop: 26 * s }}>
          <PenPalette value={color} onChange={setColor} taken={taken} s={s} />
        </View>
        <Txt variant="caption" color={colors.gray} style={{ marginTop: 12 }}>
          이 서클의 스티커·밑줄·채팅 프로필이 이 색으로 보여요. 흐린 색은 다른 멤버가 쓰고 있어요.
        </Txt>
      </View>
    </Paper>
  );
}

const styles = StyleSheet.create({
  nickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 18,
    borderBottomWidth: 1,
    borderBottomColor: colors.ink,
    paddingBottom: 8,
  },
  chip: { width: 81, height: 27, borderRadius: 17, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  input: { flex: 1, fontFamily: fonts.medium, fontSize: 20, color: colors.ink, outlineStyle: 'none' } as object,
});
