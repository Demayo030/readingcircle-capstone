import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { reportReady, useReports } from '@/data/reportStore';
import { bookById } from '@/data/seed';
import { useCircles, useMe } from '@/data/store';
import { colors, fonts } from '@/theme/tokens';
import { Carousel } from './Carousel';
import { useFrame, useScale } from './Frame';
import { notify } from './notify';
import { Envelope, MemberDots } from './ReportView';
import { Txt } from './Txt';

type Sort = 'recent' | 'created';

/**
 * 완료된 교환독서 목록 (리포트작성21 1:14964 · 리포트확인2 1:15196)
 * 내가 리포트를 낸 서클이 봉투로 모인다. 모두 내면 "리포트 확인하기", 아니면 "리포트 생성중 ...".
 * 홈 하단 스와이프 시트와 /completed 화면이 함께 쓴다.
 */
export function CompletedList() {
  const me = useMe();
  const { reports } = useReports();
  const circles = useCircles();
  const s = useScale();
  const { width } = useFrame();
  const [index, setIndex] = useState(0);
  const [sort, setSort] = useState<Sort>('recent');

  const done = useMemo(() => {
    const mine = circles.filter((c) => me && reports[c.id]?.byMember[me]);
    // 최신순: 종료일이 늦은 것부터 / 생성순: 서클 목록 순서(먼저 만든 것부터)
    return sort === 'recent'
      ? [...mine].sort((a, b) => (reports[b.id]?.endedAt ?? '').localeCompare(reports[a.id]?.endedAt ?? ''))
      : mine;
  }, [circles, me, reports, sort]);
  const current = done[Math.min(index, Math.max(0, done.length - 1))];

  return (
    <View>
      <View style={styles.head}>
        <Txt style={styles.title} color={colors.white2}>
          완료된 교환독서<Txt style={styles.count} color={colors.white2}>({done.length})</Txt>
        </Txt>
        <View style={styles.sortRow}>
          {(['recent', 'created'] as const).map((k, i) => (
            <View key={k} style={styles.sortItem}>
              {i > 0 && <View style={styles.bar} />}
              <Pressable
                onPress={() => {
                  setSort(k);
                  setIndex(0);
                }}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityState={{ selected: sort === k }}
              >
                <Txt variant={sort === k ? 'smallBold' : 'small'} color={colors.white2} style={{ opacity: sort === k ? 1 : 0.6 }}>
                  {k === 'recent' ? '최신순' : '생성순'}
                </Txt>
              </Pressable>
            </View>
          ))}
        </View>
      </View>

      {done.length === 0 ? (
        <Txt variant="small" color={colors.white2} style={styles.empty}>
          {'아직 완료된 교환독서가 없어요.\n교환독서가 끝나고 리포트를 작성하면 여기에 모여요.'}
        </Txt>
      ) : (
        <>
          <View style={{ marginTop: 22 * s }}>
            <Carousel
              items={done}
              index={Math.min(index, done.length - 1)}
              onIndex={setIndex}
              width={width}
              itemWidth={334 * s}
              gap={24 * s}
              itemLabel={(c) => `${c.name} 리포트 ${reportReady(reports[c.id], c.memberIds) ? '확인하기' : '생성중'}`}
              onPressActive={(c) =>
                reportReady(reports[c.id], c.memberIds)
                  ? router.push(`/report/view/${c.id}`)
                  : notify('모든 멤버가 리포트를 작성하면 독서 리포트가 도착해요.')
              }
              renderItem={(c) => <Envelope ready={reportReady(reports[c.id], c.memberIds)} s={s} />}
            />
          </View>
          {current && (
            <View style={styles.info}>
              <Txt style={styles.name} color={colors.white2}>
                {current.name}
              </Txt>
              <Txt variant="small" color={colors.white2}>
                {current.period ?? `${current.date}~${reports[current.id]?.endedAt ?? ''}`}
              </Txt>
              <View style={{ marginTop: 6 }}>
                <MemberDots circle={current} size={30 * s} />
              </View>
              <View style={styles.divider} />
              {current.bookIds.map((id) => {
                const b = bookById(id)!;
                return (
                  <Txt key={id} variant="caption" color={colors.white2} style={{ opacity: 0.9 }}>
                    {b.title} - {b.author}
                  </Txt>
                );
              })}
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: 16, paddingTop: 18, gap: 12 },
  title: { fontFamily: fonts.bold, fontSize: 28 },
  count: { fontFamily: fonts.light, fontSize: 28 },
  sortRow: { flexDirection: 'row', alignItems: 'center' },
  sortItem: { flexDirection: 'row', alignItems: 'center' },
  bar: { width: 1, height: 12, backgroundColor: colors.white2, opacity: 0.6, marginHorizontal: 9 },
  empty: { textAlign: 'center', marginTop: 120, lineHeight: 22, opacity: 0.85 },
  info: { alignItems: 'center', gap: 6, marginTop: 12 },
  name: { fontFamily: fonts.bold, fontSize: 24, marginBottom: 2 },
  divider: { width: 14, height: 1, backgroundColor: colors.white2, opacity: 0.6, marginVertical: 12 },
});
