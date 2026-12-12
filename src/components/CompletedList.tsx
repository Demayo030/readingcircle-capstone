import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { reportReady, useReports } from '@/data/reportStore';
import { bookById } from '@/data/seed';
import { useCircles, useMe } from '@/data/store';
import { colors, fonts } from '@/theme/tokens';
import { Carousel } from './Carousel';
import { useFrame, useScale } from './Frame';
import { notify } from './notify';
import { Envelope, MemberDots } from './ReportView';
import { Txt } from './Txt';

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

  const done = useMemo(() => {
    const mine = circles.filter((c) => me && reports[c.id]?.byMember[me]);
    // 교환독서 종료일이 늦은 것(최근에 끝난 것)부터 (정렬 버튼은 두지 않는다)
    const endOf = (c: (typeof mine)[number]) => c.period?.split('~')[1] ?? reports[c.id]?.endedAt ?? '';
    const startOf = (c: (typeof mine)[number]) => c.period?.split('~')[0] ?? c.date ?? '';
    return [...mine].sort((a, b) => endOf(b).localeCompare(endOf(a)) || startOf(b).localeCompare(startOf(a)));
  }, [circles, me, reports]);
  const current = done[Math.min(index, Math.max(0, done.length - 1))];

  return (
    <View>
      <View style={styles.head}>
        <Txt style={styles.title} color={colors.white2}>
          완료된 교환독서
          <Txt style={styles.count} color={colors.white2}>
            ({done.length})
          </Txt>
        </Txt>
      </View>

      {done.length === 0 ? (
        <Txt variant="small" color={colors.white2} style={styles.empty}>
          교환독서를 완료하면 리포트가 생성됩니다
        </Txt>
      ) : (
        <>
          <View style={{ marginTop: 42 * s }}>
            <Carousel
              items={done}
              index={Math.min(index, done.length - 1)}
              onIndex={setIndex}
              width={width}
              itemWidth={335 * s}
              gap={33 * s}
              padTop={0}
              itemLabel={(c) => `${c.name} 리포트 ${reportReady(reports[c.id], c.memberIds) ? '확인하기' : '생성중'}`}
              onPressActive={(c) =>
                reportReady(reports[c.id], c.memberIds)
                  ? router.push(`/report/view/${c.id}`)
                  : notify('모든 멤버가 리포트를 작성하면 독서 리포트가 도착해요.')
              }
              renderItem={(c) => <Envelope circle={c} ready={reportReady(reports[c.id], c.memberIds)} s={s} />}
            />
          </View>
          {current && (
            <View style={styles.info}>
              <Txt style={styles.name} color={colors.white2}>
                {current.name}
              </Txt>
              <Txt style={styles.period} color={colors.white2}>
                {current.period ?? `${current.date}~${reports[current.id]?.endedAt ?? ''}`}
              </Txt>
              <View style={{ marginTop: 14 * s }}>
                <MemberDots circle={current} size={34 * s} />
              </View>
              <View style={styles.divider} />
              {current.bookIds.map((id) => {
                const b = bookById(id)!;
                return (
                  <Txt key={id} style={styles.bookLine} color={colors.white2}>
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
  // Figma 1:15196: 제목 Bold/Light 32 (left 32), 정렬 16 (gap 11, 구분선 1×15 #DCDCDC)
  head: { paddingHorizontal: 32, paddingTop: 30, gap: 16 },
  title: { fontFamily: fonts.bold, fontSize: 32 },
  count: { fontFamily: fonts.light, fontSize: 32 },
  period: { fontFamily: fonts.medium, fontSize: 15 },
  bookLine: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
  empty: { textAlign: 'center', marginTop: 120, lineHeight: 22, opacity: 0.85 },
  info: { alignItems: 'center', marginTop: 21 },
  name: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 32, marginBottom: 10 },
  divider: { width: 17, height: 1, backgroundColor: colors.white2, opacity: 0.8, marginTop: 23, marginBottom: 15 },
});
