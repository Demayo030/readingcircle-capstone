import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Toggle } from '@/components/MyPageParts';
import { notify } from '@/components/notify';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useAuth, type Settings } from '@/data/authStore';
import { colors } from '@/theme/tokens';

/** 전체 설정 = 알림 설정 (2:6414) */
export default function SettingsScreen() {
  const { data, updateSettings } = useAuth();
  const st = data.settings;
  const off = !st.push;

  const sub: { key: keyof Settings; label: string }[] = [
    { key: 'pushChat', label: '채팅 알림' },
    { key: 'pushPost', label: '새 게시글 알림' },
    { key: 'pushReply', label: '내 게시물에 달린 답글 알림' },
    { key: 'pushExchange', label: '교환일 알림' },
  ];

  return (
    <Paper>
      <TopBar title="알림 설정" />
      <View style={styles.card}>
        <Txt variant="headerBold" color={colors.ink} style={{ marginBottom: 14 }}>
          푸시알림 설정
        </Txt>
        <View style={styles.row}>
          <Txt variant="body" color={colors.black}>
            알림 끄기
          </Txt>
          <Toggle label="알림 끄기" on={off} onChange={(v) => updateSettings({ push: !v })} />
        </View>
        <View style={styles.line} />
        <View style={styles.row}>
          <Txt variant="body" color={off ? colors.gray : colors.ink}>
            모든 그룹에 설정 적용하기
          </Txt>
          <Toggle label="모든 그룹에 설정 적용하기" on={st.applyAll} disabled={off} onChange={(v) => updateSettings({ applyAll: v })} />
        </View>
        <View style={styles.line} />
        {sub.map((x, i) => (
          <View key={x.key}>
            <View style={[styles.row, styles.subRow]}>
              <Txt variant="body" color={off ? colors.gray : colors.ink} style={{ flex: 1 }}>
                {x.label}
              </Txt>
              <Toggle label={x.label} on={!off && Boolean(st[x.key])} disabled={off} onChange={(v) => updateSettings({ [x.key]: v })} />
              <Pressable
                onPress={() => notify(st.applyAll ? '모든 서클에 같은 설정이 적용돼요.' : '서클별 알림 설정은 마음밥 서클에만 있어요.')}
                hitSlop={8}
                accessibilityLabel={`${x.label} 자세히`}
                style={{ marginLeft: 8, transform: [{ scaleX: -1 }] }}
              >
                <Icon name="chevron-left" size={22} color={colors.gray} />
              </Pressable>
            </View>
            {i < sub.length - 1 && <View style={[styles.line, styles.subLine]} />}
          </View>
        ))}
      </View>
      <Txt variant="caption" color={colors.gray} style={styles.note}>
        서버가 없는 시연 버전이라 실제 푸시 알림은 오지 않아요. 설정 값은 이 기기에 저장돼요.
      </Txt>
    </Paper>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 22,
    marginHorizontal: 15,
    paddingHorizontal: 19,
    paddingTop: 18,
    paddingBottom: 8,
    borderRadius: 9,
    backgroundColor: colors.white2,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    elevation: 3,
  },
  row: { height: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  subRow: { paddingLeft: 18, paddingRight: 0 },
  line: { height: 1, backgroundColor: colors.grayMid },
  subLine: { marginLeft: 18, marginRight: 18 },
  note: { marginHorizontal: 24, marginTop: 14 },
});
