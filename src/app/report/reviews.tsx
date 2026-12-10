import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useScale } from '@/components/Frame';
import { Paper } from '@/components/Paper';
import { Stars } from '@/components/ReportParts';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useReports } from '@/data/reportStore';
import { averageRating, bookReviews } from '@/data/reportSummary';
import { bookById, memberById } from '@/data/seed';
import { useMe } from '@/data/store';
import { colors, fonts } from '@/theme/tokens';

/** 도서별 총평 모아보기 (리포트확인7, 6:11699): 내가 쓴 총평이 맨 위 */
export default function ReviewsScreen() {
  const { circleId, bookId } = useLocalSearchParams<{ circleId: string; bookId: string }>();
  const { reports } = useReports();
  const me = useMe();
  const s = useScale();
  const insets = useSafeAreaInsets();
  const state = reports[circleId];
  const book = bookById(bookId);

  if (!state || !book) {
    return (
      <Paper>
        <TopBar />
        <Txt style={{ padding: 16 }}>총평을 찾을 수 없어요.</Txt>
      </Paper>
    );
  }

  const list = [...bookReviews(state, book.id)].sort((a, b) => (a.memberId === me ? -1 : b.memberId === me ? 1 : 0));
  const avg = averageRating(state, book.id);

  return (
    <Paper>
      <TopBar />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 32 + insets.bottom }]}>
        <Txt style={styles.title}>{`'${book.title}' 총평`}</Txt>
        <View style={styles.avgBox}>
          <Txt variant="body" color={colors.gray}>
            평균 별점 <Txt variant="bodyBold" color={colors.main}>{avg}</Txt>
          </Txt>
          <Stars value={avg} size={44 * s} gap={9 * s} />
        </View>
        {list.map((r) => {
          const m = memberById(r.memberId);
          return (
            <View key={r.memberId} style={styles.card}>
              <View style={[styles.bar, { backgroundColor: m.color }]} />
              <View style={{ flex: 1, gap: 8 }}>
                <Txt variant="caption" color={r.memberId === me ? colors.main : colors.gray}>
                  {r.memberId === me ? '내가 작성한 총평' : m.name}
                </Txt>
                <Stars value={r.rating} size={20} gap={2} color={m.color} />
                <Txt variant="small" color={colors.black}>
                  {r.text}
                </Txt>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </Paper>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, paddingTop: 30, gap: 14 },
  title: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 34, color: colors.black, marginBottom: 6 },
  avgBox: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 24,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.grayMid,
    backgroundColor: 'rgba(255,255,255,0.4)',
    marginBottom: 4,
  },
  card: {
    flexDirection: 'row',
    gap: 14,
    paddingVertical: 14,
    paddingRight: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.grayMid,
    backgroundColor: 'rgba(255,255,255,0.5)',
    overflow: 'hidden',
  },
  bar: { width: 9, marginVertical: -14 },
});
