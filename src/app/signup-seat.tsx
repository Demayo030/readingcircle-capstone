import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/AuthParts';
import { useScale } from '@/components/Frame';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { images } from '@/data/assets';
import { useAuth } from '@/data/authStore';
import { bookHeldBy, circles, memberById } from '@/data/seed';
import type { MemberId } from '@/data/types';
import { colors, radius, shadow } from '@/theme/tokens';

/**
 * 회원가입 2단계: 예시 서클 '마음밥'의 자리 이어받기.
 * 서버가 없어 새 서클을 만들 수 없으므로, 시연에서는 예시 서클의 한 자리를 이어받아 바로 참여한다.
 */
export default function SignupSeat() {
  const s = useScale();
  const insets = useSafeAreaInsets();
  const { draft, openSeats, completeSignup } = useAuth();
  const circle = circles.find((c) => c.id === 'maeumbap') ?? circles[0];
  const open = openSeats();
  const [pick, setPick] = useState<MemberId | null>(open.find((id) => id !== 'yewon') ?? open[0] ?? null);

  if (!draft) return <Redirect href="/signup" />;

  const size = 78 * s;
  const book = pick ? bookHeldBy(circle, pick) : undefined;

  return (
    <Paper>
      <TopBar title="서클 참여" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 28 * s, paddingBottom: insets.bottom + 24, flexGrow: 1 }}>
        <Txt variant="title" color={colors.ink} style={{ lineHeight: 34 }}>
          {`${draft.name}님,\n체험용 서클에 초대됐어요!`}
        </Txt>
        <Txt variant="body" color={colors.gray} style={{ marginTop: 10 }}>
          이어받을 자리를 골라 주세요. 그 자리의 책 순서와 기록은 그대로 이어지고, 이름과 사진은 내 것으로 바뀌어요.
        </Txt>

        <View style={[styles.card, shadow.card, { marginTop: 24 * s }]}>
          <Image source={images.circleCover} style={[styles.cover, { width: 64 * s, height: 88 * s }]} resizeMode="cover" />
          <View style={{ flex: 1, gap: 4 }}>
            <Txt variant="headerBold" color={colors.ink}>
              {circle.name}
            </Txt>
            <Txt variant="small" color={colors.gray}>
              {`멤버 4명 · 책 4권 · 지금 ${circle.round}차 교환 중`}
            </Txt>
          </View>
        </View>

        <View style={[styles.seats, { marginTop: 28 * s }]}>
          {circle.memberIds.map((id) => {
            const m = memberById(id);
            const taken = !open.includes(id);
            const on = pick === id;
            return (
              <Pressable
                key={id}
                disabled={taken}
                onPress={() => setPick(id)}
                style={[styles.seat, taken && { opacity: 0.35 }]}
                accessibilityRole="radio"
                accessibilityState={{ selected: on, disabled: taken }}
                accessibilityLabel={`${m.name} 자리${taken ? ', 이미 가입한 사람이 있어요' : ''}`}
              >
                <View style={[styles.ring, { width: size + 10, height: size + 10, borderRadius: (size + 10) / 2 }, on && { borderColor: m.color }]}>
                  <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: m.color, alignItems: 'center', justifyContent: 'center' }}>
                    {m.isAdmin && (
                      <Txt variant="small" color={colors.white}>
                        관리자
                      </Txt>
                    )}
                  </View>
                </View>
                <Txt variant={on ? 'bodyBold' : 'body'} color={colors.ink}>
                  {m.name}
                </Txt>
                {taken && (
                  <Txt variant="caption" color={colors.gray}>
                    가입됨
                  </Txt>
                )}
              </Pressable>
            );
          })}
        </View>

        {pick && (
          <View style={[styles.info, { marginTop: 24 * s }]}>
            <Txt variant="small" color={colors.ink}>
              {`${memberById(pick).name} 자리 → `}
              <Txt variant="smallBold" color={colors.main}>
                {draft.name}
              </Txt>
            </Txt>
            {book && (
              <Txt variant="small" color={colors.gray}>
                {`지금 읽는 책 「${book.title}」 · 펜 색은 마이페이지에서 바꿀 수 있어요`}
              </Txt>
            )}
            {memberById(pick).isAdmin && (
              <Txt variant="small" color={colors.point}>
                관리자 자리예요. 교환일 설정 등 관리자 기능도 함께 넘겨받아요.
              </Txt>
            )}
          </View>
        )}

        <View style={{ flex: 1, minHeight: 32 }} />
        <PrimaryButton
          label="참여하고 시작하기"
          disabled={!pick}
          s={s}
          onPress={() => {
            if (!pick) return;
            completeSignup(pick);
            router.dismissAll();
            router.replace('/home');
          }}
        />
      </ScrollView>
    </Paper>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 14,
    borderRadius: radius.card,
    backgroundColor: colors.white2,
  },
  cover: { borderRadius: 2 },
  seats: { flexDirection: 'row', justifyContent: 'space-between' },
  seat: { alignItems: 'center', gap: 6 },
  ring: { borderWidth: 2.5, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  info: { gap: 6, padding: 14, borderRadius: radius.card, backgroundColor: 'rgba(53, 67, 139, 0.07)' },
});
