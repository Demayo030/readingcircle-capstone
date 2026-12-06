import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Carousel } from '@/components/Carousel';
import { useFrame, useScale } from '@/components/Frame';
import { Icon } from '@/components/Icon';
import { notify } from '@/components/notify';
import { Envelope, MemberDots } from '@/components/ReportView';
import { Txt } from '@/components/Txt';
import { reportReady, useReports } from '@/data/reportStore';
import { bookById, circles } from '@/data/seed';
import { useMe } from '@/data/store';
import { colors, fonts } from '@/theme/tokens';

/**
 * 완료된 교환독서 (리포트작성21 1:14964 · 리포트확인2 1:15196)
 * 내가 리포트를 낸 서클이 봉투로 모인다. 모두 내면 "리포트 확인하기", 아니면 "리포트 생성중 ...".
 */
export default function CompletedScreen() {
  const me = useMe();
  const { reports } = useReports();
  const s = useScale();
  const { width } = useFrame();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(0);

  const done = circles.filter((c) => me && reports[c.id]?.byMember[me]);
  const current = done[index];

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12 }]}>
      <View style={styles.sheet}>
        <Pressable onPress={() => router.back()} hitSlop={14} style={styles.handle} accessibilityRole="button" accessibilityLabel="닫기">
          <View style={{ transform: [{ rotate: '180deg' }] }}>
            <Icon name="chevron-up" size={18} color={colors.white2} />
          </View>
        </Pressable>
        <ScrollView contentContainerStyle={{ paddingBottom: 32 + insets.bottom }}>
          <View style={styles.head}>
            <Txt style={styles.title} color={colors.white2}>
              완료된 교환독서<Txt style={styles.count} color={colors.white2}>({done.length})</Txt>
            </Txt>
            <View style={styles.sortRow}>
              <Txt variant="smallBold" color={colors.white2}>
                최신순
              </Txt>
              <View style={styles.bar} />
              <Txt variant="small" color={colors.white2} style={{ opacity: 0.6 }}>
                생성순
              </Txt>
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
                  index={index}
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
                    {current.period ?? current.date}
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
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#8E8E8E' },
  sheet: { flex: 1, backgroundColor: colors.main, borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' },
  handle: { alignSelf: 'center', paddingTop: 10, paddingBottom: 4 },
  head: { paddingHorizontal: 16, paddingTop: 18, gap: 12 },
  title: { fontFamily: fonts.bold, fontSize: 28 },
  count: { fontFamily: fonts.light, fontSize: 28 },
  sortRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  bar: { width: 1, height: 12, backgroundColor: colors.white2, opacity: 0.6 },
  empty: { textAlign: 'center', marginTop: 120, lineHeight: 22, opacity: 0.85 },
  info: { alignItems: 'center', gap: 6, marginTop: 12 },
  name: { fontFamily: fonts.bold, fontSize: 24, marginBottom: 2 },
  divider: { width: 14, height: 1, backgroundColor: colors.white2, opacity: 0.6, marginVertical: 12 },
});
