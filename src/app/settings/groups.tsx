import { Image, ScrollView, StyleSheet, View } from 'react-native';

import { PUSH_ITEMS, Toggle } from '@/components/MyPageParts';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { circleArt } from '@/data/assets';
import { useAuth } from '@/data/authStore';
import { useReports } from '@/data/reportStore';
import { useCircles, useMe } from '@/data/store';
import { colors } from '@/theme/tokens';

/**
 * 그룹별 알림 설정 (새로 만든 화면).
 * '모든 그룹에 설정 적용하기'를 끈 상태에서 알림 설정의 화살표로 들어온다.
 * 알림 설정 카드와 같은 모양으로, 내가 속한 서클마다 카드 한 장.
 */
export default function GroupSettings() {
  const me = useMe();
  const { reports } = useReports();
  // 종료된 교환독서(아카이브룸)는 새 댓글·답글이 없으니 알림 설정에서 뺀다
  const circles = useCircles().filter((c) => me && c.memberIds.includes(me) && !reports[c.id] && !c.pendingIds?.includes(me));
  const { groupPush, updateGroup, data } = useAuth();
  const off = !data.settings.push;

  return (
    <Paper>
      <TopBar title="그룹별 알림 설정" />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {circles.map((c) => {
          const g = groupPush(c.id);
          return (
            <View key={c.id} style={styles.card}>
              <View style={styles.head}>
                <Image source={circleArt(c)} style={styles.cover} />
                <Txt variant="headerBold" color={colors.ink} style={{ flex: 1 }} numberOfLines={1}>
                  {c.name}
                </Txt>
              </View>
              {PUSH_ITEMS.map((x) => (
                <View key={x.key}>
                  <View style={styles.line} />
                  <View style={styles.row}>
                    <Txt variant="body" color={off ? colors.gray : colors.ink} style={{ flex: 1 }}>
                      {x.label}
                    </Txt>
                    <Toggle
                      label={`${c.name} ${x.label}`}
                      on={!off && g[x.key]}
                      disabled={off}
                      onChange={(v) => updateGroup(c.id, { [x.key]: v })}
                    />
                  </View>
                </View>
              ))}
            </View>
          );
        })}
        {off && (
          <Txt variant="caption" color={colors.gray} style={styles.note}>
            알림이 꺼져 있어요. 알림 설정에서 「알림 끄기」를 해제하면 바꿀 수 있어요.
          </Txt>
        )}
      </ScrollView>
    </Paper>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 18,
    marginHorizontal: 15,
    paddingHorizontal: 19,
    paddingTop: 14,
    paddingBottom: 4,
    borderRadius: 9,
    backgroundColor: colors.white2,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    elevation: 3,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 12 },
  cover: { width: 34, height: 46, borderRadius: 2 },
  row: { height: 50, flexDirection: 'row', alignItems: 'center' },
  line: { height: 1, backgroundColor: colors.grayMid },
  note: { marginHorizontal: 24, marginTop: 14 },
});
