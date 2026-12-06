import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { circleStatus, useReports } from '@/data/reportStore';
import { bookHeldBy, lastRound, memberById } from '@/data/seed';
import { useMe, useStore } from '@/data/store';
import type { Circle } from '@/data/types';
import { colors, radius } from '@/theme/tokens';
import { confirmAsk } from './notify';
import { Txt } from './Txt';

/** '교환독서 종료하기'를 누르면: 확인 → 종료 → 리포트 플로우(리포트작성1)로 */
export function askEndCircle(circle: Circle, endCircle: (id: string) => void) {
  confirmAsk(
    '교환독서 종료하기',
    `'${circle.name}' 교환독서를 종료하고 리포트를 작성할까요?\n종료하면 게시판은 읽기 전용(아카이브룸)이 돼요.`,
    '종료하기',
    () => {
      endCircle(circle.id);
      router.push(`/report/${circle.id}`);
    },
  );
}

/**
 * 홈의 서클 표지 아래 회차 버튼
 * - 1~3차: '다음 회차로 넘기기' (시연용, 누구나)
 * - 마지막(4차): 방장(예원)에게만 '교환독서 종료하기' → 리포트 플로우. 다른 멤버에게는 안내 문구
 * - 종료 후 리포트를 아직 안 썼으면: '리포트 작성하기'
 */
export function RoundControls({ circle, s }: { circle: Circle; s: number }) {
  const me = useMe();
  const { nextRound } = useStore();
  const { reports, endCircle } = useReports();
  const status = circleStatus(reports, circle.id, me);
  const last = lastRound(circle);
  const isAdmin = !!me && !!memberById(me).isAdmin;
  const width = 316 * s;

  if (status === 'needsReport') {
    return (
      <Button label="리포트 작성하기" tone="main" width={width} onPress={() => router.push(`/report/${circle.id}`)} />
    );
  }
  if (status !== 'active') return null;

  if (circle.round < last) {
    const next = circle.round + 1;
    const myNextBook = me ? bookHeldBy({ ...circle, round: next }, me) : undefined;
    return (
      <View style={styles.wrap}>
        <Txt variant="caption" color={colors.gray}>
          지금 교환 {circle.round}차 · 마지막은 {last}차
        </Txt>
        <Button
          label={`다음 회차로 넘기기 (${next}차)`}
          tone="outline"
          width={width}
          onPress={() =>
            confirmAsk(
              `교환 ${next}차로 넘길까요?`,
              `책이 시계방향으로 다음 멤버에게 넘어가요.${myNextBook ? `\n${next}차에 내가 읽을 책: ${myNextBook.title}` : ''}`,
              '넘기기',
              () => nextRound(circle.id),
            )
          }
        />
      </View>
    );
  }

  // 마지막 회차
  return (
    <View style={styles.wrap}>
      <Txt variant="caption" color={colors.gray}>
        마지막 회차예요 (교환 {circle.round}차)
      </Txt>
      {isAdmin ? (
        <Button label="교환독서 종료하기" tone="danger" width={width} onPress={() => askEndCircle(circle, endCircle)} />
      ) : (
        <Txt variant="small" color={colors.ink} style={styles.waiting}>
          {'방장 예원이 교환독서를 종료하면\n리포트를 작성할 수 있어요.'}
        </Txt>
      )}
    </View>
  );
}

function Button({
  label,
  tone,
  width,
  onPress,
}: {
  label: string;
  tone: 'outline' | 'danger' | 'main';
  width: number;
  onPress: () => void;
}) {
  const color = tone === 'danger' ? '#C0392B' : tone === 'main' ? colors.white2 : colors.main;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { width },
        tone === 'main' && { backgroundColor: colors.main, borderColor: colors.main },
        pressed && { opacity: 0.8 },
      ]}
      accessibilityRole="button"
    >
      <Txt variant="bodyBold" color={color}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 8 },
  button: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.option + 3,
    borderWidth: 1,
    borderColor: colors.grayMid,
    backgroundColor: colors.white2,
  },
  waiting: { textAlign: 'center', lineHeight: 20, opacity: 0.8 },
});
