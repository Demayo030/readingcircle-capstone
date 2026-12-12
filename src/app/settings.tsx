import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Toggle } from '@/components/MyPageParts';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useAuth, type GroupPush } from '@/data/authStore';
import { colors } from '@/theme/tokens';

/** 묶음별 세부 알림 */
const SECTIONS: { title: string; items: { key: keyof GroupPush; label: string }[] }[] = [
  {
    title: '서클',
    items: [
      { key: 'pushChat', label: '채팅 알림' },
      { key: 'pushExchange', label: '교환 완료 알림' },
    ],
  },
  {
    title: '게시판',
    items: [
      { key: 'pushPost', label: '새 게시물 알림' },
      { key: 'pushReply', label: '내 게시물에 달린 답글 알림' },
    ],
  },
];

/**
 * 알림 설정 (2:6414)
 * - 알림 받기 / 모든 그룹에 설정 적용하기 / 그룹별 알림 설정(모든 그룹 적용을 껐을 때만 열림)
 * - 아래 '서클' · '게시판' 세부 알림은 늘 보이고, 알림을 끄거나 모든 그룹 적용을 끄면 회색으로 잠긴다
 */
export default function SettingsScreen() {
  const { data, updateSettings } = useAuth();
  const st = data.settings;
  const off = !st.push;
  // 세부 알림을 여기서 바꿀 수 있을 때: 알림이 켜져 있고, 모든 그룹에 같은 설정
  const editable = !off && st.applyAll;
  const groupLinkOn = !off && !st.applyAll;

  return (
    <Paper>
      <TopBar title="알림 설정" />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={[styles.card, { marginTop: 22 }]}>
          <View style={styles.row}>
            <Txt variant="body" color={colors.black} style={{ flex: 1 }}>
              알림 받기
            </Txt>
            <Toggle label="알림 받기" on={!off} onChange={(v) => updateSettings({ push: v })} />
          </View>
          <View style={styles.line} />
          <View style={styles.row}>
            <Txt variant="body" color={off ? colors.gray : colors.black} style={{ flex: 1 }}>
              모든 그룹에 설정 적용하기
            </Txt>
            <Toggle
              label="모든 그룹에 설정 적용하기"
              on={!off && st.applyAll}
              disabled={off}
              onChange={(v) => updateSettings({ applyAll: v })}
            />
          </View>
          <View style={styles.line} />
          {/* 모든 그룹 적용을 끄면 여기서 서클마다 따로 설정 */}
          <Pressable
            onPress={() => router.push('/settings/groups')}
            disabled={!groupLinkOn}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
            accessibilityRole="button"
            accessibilityState={{ disabled: !groupLinkOn }}
            accessibilityLabel="그룹별 알림 설정"
          >
            <Txt variant="body" color={groupLinkOn ? colors.black : colors.gray} style={{ flex: 1 }}>
              그룹별 알림 설정
            </Txt>
            <Icon name="chevron-right" size={22} color={groupLinkOn ? colors.ink : colors.grayMid} />
          </Pressable>
        </View>

        {SECTIONS.map((sec) => (
          <View key={sec.title}>
            <Txt variant="caption" color={colors.gray} style={styles.section}>
              {sec.title}
            </Txt>
            <View style={styles.card}>
              {sec.items.map((x, i) => (
                <View key={x.key}>
                  {i > 0 && <View style={styles.line} />}
                  <View style={styles.row}>
                    <Txt variant="body" color={editable ? colors.black : colors.gray} style={{ flex: 1 }}>
                      {x.label}
                    </Txt>
                    <Toggle
                      label={x.label}
                      on={editable && st[x.key]}
                      disabled={!editable}
                      onChange={(v) => updateSettings({ [x.key]: v })}
                    />
                  </View>
                </View>
              ))}
            </View>
          </View>
        ))}

        <Txt variant="caption" color={colors.gray} style={styles.note}>
          {off
            ? '알림이 꺼져 있어요.'
            : st.applyAll
              ? '모든 서클에 같은 알림 설정이 적용돼요.'
              : '서클마다 따로 설정해요. 「그룹별 알림 설정」에서 서클별 알림을 바꿔 보세요.'}
          {'\n'}서버가 없는 시연 버전이라 실제 푸시 알림은 오지 않아요. 설정 값은 이 기기에 저장돼요.
        </Txt>
      </ScrollView>
    </Paper>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 15,
    paddingHorizontal: 19,
    paddingVertical: 4,
    borderRadius: 9,
    backgroundColor: colors.white2,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    elevation: 3,
  },
  // 모든 줄의 토글이 같은 오른쪽 끝에 오도록 같은 높이·정렬
  row: { height: 52, flexDirection: 'row', alignItems: 'center' },
  line: { height: 1, backgroundColor: colors.grayMid },
  section: { marginHorizontal: 26, marginTop: 22, marginBottom: 8 },
  note: { marginHorizontal: 24, marginTop: 14, lineHeight: 18 },
});
