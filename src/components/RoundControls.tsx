import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { isCircleAdmin } from '@/data/clubStore';
import { circleStatus, useReports } from '@/data/reportStore';
import { bookHeldBy, lastRound } from '@/data/seed';
import { useMe, useStore } from '@/data/store';
import type { Circle } from '@/data/types';
import { colors, fonts } from '@/theme/tokens';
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
    'danger',
  );
}

/**
 * 서클 화면 아래 버튼 (전원도서설정완료_서클 15:15621의 '교환독서 종료하기' 89:14022와 같은 모양)
 * - 1~3차: '다음 회차로 넘기기' (시연용)
 * - 마지막(4차): 방장(관리자)에게만 '교환독서 종료하기' → 리포트 플로우
 * - 종료 후 리포트를 아직 안 썼으면: '리포트 작성하기'
 */
export function CircleActionButton({ circle, height }: { circle: Circle; height: number }) {
  const me = useMe();
  const { nextRound } = useStore();
  const { reports, endCircle } = useReports();
  const status = circleStatus(reports, circle.id, me);
  const last = lastRound(circle);
  const isAdmin = isCircleAdmin(circle, me);

  let label: string | null = null;
  let color: string = colors.main;
  let onPress = () => {};

  if (status === 'needsReport') {
    label = '리포트 작성하기';
    onPress = () => router.push(`/report/${circle.id}`);
  } else if (status === 'active' && circle.round < last) {
    const next = circle.round + 1;
    const myNextBook = me ? bookHeldBy({ ...circle, round: next }, me) : undefined;
    label = '다음 회차로 넘기기';
    onPress = () =>
      confirmAsk(
        `교환 ${next}차로 넘길까요?`,
        `책이 시계방향으로 다음 멤버에게 넘어가요.${myNextBook ? `\n${next}차에 내가 읽을 책: ${myNextBook.title}` : ''}`,
        '넘기기',
        () => nextRound(circle.id),
      );
  } else if (status === 'active' && isAdmin) {
    label = '교환독서 종료하기';
    color = colors.red;
    onPress = () => askEndCircle(circle, endCircle);
  }

  if (!label) return null;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.button, { height }, pressed && { opacity: 0.8 }]}
      accessibilityRole="button"
    >
      <Txt style={styles.label} color={color}>
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Figma 89:14022: bg #FBFAFA, drop-shadow 0 0 2 rgba(0,0,0,.25), radius 7, Bold 16
  button: {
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
  label: { fontFamily: fonts.bold, fontSize: 16 },
});
