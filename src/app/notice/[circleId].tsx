import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { notify } from '@/components/notify';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { isCircleAdmin, parseDate, useClub, type Exchange } from '@/data/clubStore';
import { lastRound } from '@/data/seed';
import { useCircle, useMe } from '@/data/store';
import { colors, fonts } from '@/theme/tokens';

const WEEK_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const dateLine = (ex: Exchange) => {
  const d = parseDate(ex.date, ex.time);
  return `${d.getFullYear()} ${String(d.getMonth() + 1).padStart(2, '0')} ${String(d.getDate()).padStart(2, '0')} (${WEEK_EN[d.getDay()]}) ${ex.time}`;
};

/**
 * 공지사항 화면 (2:7147): 전체 공지(서클당 하나) + 다가오는 교환일 카드.
 * 관리자만 연필(수정)과 '교환일을 정해 주세요' 카드가 보인다.
 */
export default function NoticeScreen() {
  const { circleId } = useLocalSearchParams<{ circleId: string }>();
  const circle = useCircle(circleId);
  const me = useMe();
  const insets = useSafeAreaInsets();
  const { notices, schedules } = useClub();
  const [open, setOpen] = useState(false);
  const [today] = useState(() => {
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime();
  });
  if (!circle) return null;

  const admin = isCircleAdmin(circle, me);
  const notice = notices[circle.id];
  const all = [...(schedules[circle.id] ?? [])].sort((a, b) => a.round - b.round);
  const upcoming = all.filter((x) => x.round > circle.round);
  // 이미 지난 교환일도 위에 흐리게 남겨 둔다 (지금 회차가 시작된 날 등)
  const past = all.filter((x) => x.round <= circle.round);
  const nextRound = Math.max(circle.round, ...upcoming.map((x) => x.round)) + 1;
  // 서클에서 할 수 있는 교환 횟수(멤버 수)보다 더 많이는 정할 수 없다
  const last = lastRound(circle);
  const canAdd = nextRound <= last;
  const label = (round: number) => (round > last ? '도서 교환일' : `${round}차 교환일`);
  const lines = notice?.body.split('\n') ?? [];

  return (
    <Paper>
      <TopBar title="공지사항" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 41, paddingBottom: insets.bottom + 120 }}>
        {notice ? (
          <Pressable
            onPress={() => setOpen((v) => !v)}
            style={[styles.notice]}
            accessibilityRole="button"
            accessibilityLabel="공지 자세히 보기"
          >
            <Txt style={styles.noticeTitle} color={colors.white2} numberOfLines={open ? undefined : 1}>
              {notice.title}
            </Txt>
            <Txt style={styles.noticeBody} color={colors.white2} numberOfLines={open ? undefined : 3}>
              {lines.join('\n')}
            </Txt>
            {/* 세 줄이 넘을 때만 펼치기/접기 */}
            {lines.length > 3 && (
              <Txt variant="caption" color={colors.white2} style={{ fontFamily: fonts.light, marginTop: 14, marginLeft: 5 }}>
                {open ? '접기' : '자세히 보기'}
              </Txt>
            )}
            {admin && (
              <Pressable
                onPress={() => router.push(`/notice/edit/${circle.id}`)}
                style={[styles.edit, { backgroundColor: 'rgba(251,250,250,0.18)' }]}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="공지 수정"
              >
                <Icon name="edit" size={14} color={colors.white2} />
              </Pressable>
            )}
          </Pressable>
        ) : (
          <Pressable
            onPress={() =>
              admin ? router.push(`/notice/edit/${circle.id}`) : notify('아직 공지가 없어요.\n공지는 관리자가 작성할 수 있어요.')
            }
            style={styles.empty}
            accessibilityRole="button"
          >
            <Txt variant="body" color={colors.gray}>
              {admin ? '+ 서클 공지를 작성해 주세요' : '아직 공지가 없어요'}
            </Txt>
          </Pressable>
        )}

        <View style={styles.divider} />

        {past.map((ex) => (
          <View key={`past-${ex.round}`} style={[styles.exCard, styles.exPast]}>
            <View style={[styles.exLeft, { opacity: 0.6 }]}>
              <Txt style={styles.exRound} color={colors.main}>
                {label(ex.round)}
              </Txt>
              <Txt style={styles.exD} color={colors.main}>
                완료
              </Txt>
            </View>
            <View style={styles.exLine} />
            <View style={{ flex: 1, gap: 2, opacity: 0.6 }}>
              <Txt variant="body" color={colors.gray}>
                {dateLine(ex)}
              </Txt>
              <Txt variant="body" color={colors.gray} numberOfLines={2}>
                {ex.place}
              </Txt>
            </View>
          </View>
        ))}
        {upcoming.length === 0 && !admin && (
          <Txt variant="body" color={colors.gray} style={{ textAlign: 'center', marginTop: 30 }}>
            아직 정해진 교환일이 없어요.
          </Txt>
        )}
        {upcoming.map((ex, i) => {
          const first = i === 0;
          const n = Math.round((parseDate(ex.date).getTime() - today) / 86400000);
          return (
            <View key={ex.round} style={[styles.exCard, !first && { backgroundColor: colors.grayMid }]}>
              <View style={[styles.exLeft, !first && { opacity: 0.7 }]}>
                <Txt style={styles.exRound} color={colors.main}>
                  {label(ex.round)}
                </Txt>
                <Txt style={styles.exD} color={colors.main}>
                  {n === 0 ? 'D-DAY' : n > 0 ? `D-${n}` : `D+${-n}`}
                </Txt>
              </View>
              <View style={styles.exLine} />
              <View style={[{ flex: 1, gap: 2 }, !first && { opacity: 0.7 }]}>
                <Txt variant="body" color={colors.gray}>
                  {dateLine(ex)}
                </Txt>
                <Txt variant="body" color={colors.gray} numberOfLines={2}>
                  {ex.place}
                </Txt>
              </View>
              {admin && (
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: '/notice/schedule/[circleId]',
                      params: { circleId: circle.id, round: String(ex.round) },
                    })
                  }
                  style={styles.edit}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={`${label(ex.round)} 수정`}
                >
                  <Icon name="edit" size={14} color={colors.ink} />
                </Pressable>
              )}
            </View>
          );
        })}
        {/* 교환일 추가도 공지처럼 점선 카드 (+ 버튼 없음) */}
        {admin && !canAdd && (
          <Pressable
            onPress={() =>
              notify(
                `${last}차 교환일까지 모두 정했어요.\n교환일을 더 추가할 수 없어요. 일정을 바꾸려면 각 교환일의 연필을 눌러 수정해 주세요.`,
              )
            }
            style={[styles.empty, styles.emptyDone, { marginBottom: 15 }]}
            accessibilityRole="button"
          >
            <Txt variant="small" color={colors.gray} style={{ textAlign: 'center', lineHeight: 20 }}>
              {`${last}차 교환일까지 모두 정했어요.\n수정하려면 교환일의 연필을 눌러 주세요.`}
            </Txt>
          </Pressable>
        )}
        {admin && canAdd && (
          <Pressable
            onPress={() =>
              router.push({ pathname: '/notice/schedule/[circleId]', params: { circleId: circle.id, round: String(nextRound) } })
            }
            style={[styles.empty, { marginBottom: 15 }]}
            accessibilityRole="button"
          >
            <Txt variant="body" color={colors.gray}>
              + 도서 교환일 추가하기
            </Txt>
          </Pressable>
        )}
        <Txt variant="caption" color={colors.gray} style={{ marginTop: 6, marginLeft: 4 }}>
          설정한 교환일이 지나면 도서가 자동으로 다음 차례로 넘어가요.
        </Txt>
      </ScrollView>
    </Paper>
  );
}

const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.25,
  shadowRadius: 4,
  shadowOffset: { width: 0, height: 0 },
  elevation: 3,
} as const;

const styles = StyleSheet.create({
  exPast: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.grayMid },
  emptyDone: { borderStyle: 'solid', opacity: 0.85 },
  notice: { ...shadow, backgroundColor: colors.main, borderRadius: 9, paddingTop: 15, paddingBottom: 16, paddingHorizontal: 15 },
  noticeTitle: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 34, paddingRight: 30 },
  noticeBody: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, marginTop: 14, marginLeft: 5 },
  empty: {
    height: 120,
    borderRadius: 9,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.grayMid,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(251,250,250,0.6)',
  },
  edit: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.white2,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  divider: { height: 1, backgroundColor: colors.gray, opacity: 0.5, marginVertical: 16 },
  exCard: {
    ...shadow,
    flexDirection: 'row',
    alignItems: 'center',
    height: 147,
    borderRadius: 9,
    backgroundColor: colors.white2,
    paddingHorizontal: 19,
    marginBottom: 15,
  },
  exLeft: { width: 106, gap: 6 },
  exRound: { fontFamily: fonts.medium, fontSize: 24 },
  exD: { fontFamily: fonts.bold, fontSize: 36 },
  exLine: { width: 1, height: 131, backgroundColor: colors.gray, marginHorizontal: 19 },
  fab: {
    position: 'absolute',
    right: 18,
    width: 71,
    height: 71,
    borderRadius: 36,
    backgroundColor: colors.white2,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
});
