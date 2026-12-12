import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { PenPalette } from '@/components/ClubParts';
import { useScale } from '@/components/Frame';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { penColor, useClub } from '@/data/clubStore';
import { useCircle, useMe } from '@/data/store';
import { colors } from '@/theme/tokens';

/**
 * 펜 설정: 이 서클 안에서 쓰는 펜 색 (이름은 마이페이지 이름으로 통일).
 * 서클 ⋮ 메뉴 또는 서클 화면의 내 이름표를 눌러 들어온다.
 * 펜 색 부분은 새서클만들기_펜색깔설정(104:10262)과 같은 모양.
 */
export default function PenScreen() {
  const { circleId } = useLocalSearchParams<{ circleId: string }>();
  const circle = useCircle(circleId);
  const me = useMe();
  const s = useScale();
  const { setPen } = useClub();
  const [color, setColor] = useState(() => (me && circle ? penColor(me, circle.id) : null));
  if (!circle || !me) return null;
  const taken = circle.memberIds.filter((id) => id !== me).map((id) => penColor(id, circle.id));

  return (
    <Paper>
      <TopBar
        title="펜 설정"
        right={
          <Pressable
            onPress={() => {
              if (color) setPen(circle.id, me, color);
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
        <Txt variant="title" color={colors.black} style={{ lineHeight: 34 }}>
          {`‘${circle.name}' 교환독서를 진행하며\n사용할 나만의 대표 색상을 선택해주세요.`}
        </Txt>
        <View style={{ marginTop: 26 * s }}>
          <PenPalette value={color} onChange={setColor} taken={taken} s={s} />
        </View>
        <Txt variant="caption" color={colors.gray} style={{ marginTop: 12 }}>
          이 서클의 스티커·밑줄·채팅 프로필이 이 색으로 보여요. 빗금이 그어진 색은 다른 멤버가 쓰고 있어서 고를 수 없어요.
        </Txt>
      </View>
    </Paper>
  );
}
