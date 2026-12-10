import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { PUSH_ITEMS, Toggle } from '@/components/MyPageParts';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useAuth } from '@/data/authStore';
import { colors } from '@/theme/tokens';

/**
 * 전체 설정 = 알림 설정 (2:6414)
 * - '모든 그룹에 설정 적용하기'를 켜면 아래에 세부 알림이 펼쳐진다 (모든 서클에 같은 값)
 * - 끄면 세부 알림은 접히고, 옆 화살표로 서클별 설정 화면에 들어간다
 */
export default function SettingsScreen() {
  const { data, updateSettings } = useAuth();
  const st = data.settings;
  const off = !st.push;

  return (
    <Paper>
      <TopBar title="알림 설정" />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.card}>
          <View style={styles.row}>
            <Txt variant="body" color={colors.black}>
              알림 끄기
            </Txt>
            <Toggle label="알림 끄기" on={off} onChange={(v) => updateSettings({ push: !v })} />
          </View>
          <View style={styles.line} />
          <View style={styles.row}>
            <Txt variant="body" color={off ? colors.gray : colors.ink} style={{ flex: 1 }}>
              모든 그룹에 설정 적용하기
            </Txt>
            <Toggle
              label="모든 그룹에 설정 적용하기"
              on={st.applyAll}
              disabled={off}
              onChange={(v) => updateSettings({ applyAll: v })}
            />
            {/* 꺼져 있을 때만: 서클별 설정으로 */}
            <Pressable
              onPress={() => router.push('/settings/groups')}
              disabled={st.applyAll || off}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="그룹별 알림 설정"
              style={[styles.arrow, (st.applyAll || off) && { opacity: 0 }]}
            >
              <Icon name="chevron-right" size={24} color={colors.gray} />
            </Pressable>
          </View>
          {st.applyAll && (
            <>
              <View style={styles.line} />
              {PUSH_ITEMS.map((x, i) => (
                <View key={x.key}>
                  <View style={[styles.row, styles.subRow]}>
                    <Txt variant="body" color={off ? colors.gray : colors.ink} style={{ flex: 1 }}>
                      {x.label}
                    </Txt>
                    <Toggle
                      label={x.label}
                      on={!off && st[x.key]}
                      disabled={off}
                      onChange={(v) => updateSettings({ [x.key]: v })}
                    />
                  </View>
                  {i < PUSH_ITEMS.length - 1 && <View style={[styles.line, styles.subLine]} />}
                </View>
              ))}
            </>
          )}
        </View>
        <Txt variant="caption" color={colors.gray} style={styles.note}>
          {st.applyAll
            ? '모든 서클에 같은 알림 설정이 적용돼요.'
            : '서클마다 따로 설정해요. 오른쪽 화살표를 눌러 서클별 알림을 바꿔 보세요.'}
          {'\n'}서버가 없는 시연 버전이라 실제 푸시 알림은 오지 않아요. 설정 값은 이 기기에 저장돼요.
        </Txt>
      </ScrollView>
    </Paper>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 22,
    marginHorizontal: 15,
    paddingHorizontal: 19,
    paddingTop: 4,
    paddingBottom: 4,
    borderRadius: 9,
    backgroundColor: colors.white2,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    elevation: 3,
  },
  row: { height: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  subRow: { paddingLeft: 18 },
  arrow: { marginLeft: 6, marginRight: -6 },
  line: { height: 1, backgroundColor: colors.grayMid },
  subLine: { marginLeft: 18 },
  note: { marginHorizontal: 24, marginTop: 14, lineHeight: 18 },
});
