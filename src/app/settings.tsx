import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { PushSettings, Toggle } from '@/components/MyPageParts';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useAuth } from '@/data/authStore';
import { colors } from '@/theme/tokens';

/**
 * 알림 설정 (2:6414)
 * 1) 맨 위 '알림 받기' 하나로 전체를 켜고 끈다 (끄면 아래는 모두 숨김)
 * 2) 적용 범위: 모든 서클에 같게 / 서클마다 따로 (따로면 서클별 설정 화면으로)
 * 3) 알림 받을 항목: 서클(채팅·교환 완료) · 게시판(새 게시물 종류 칩·답글)
 */
export default function SettingsScreen() {
  const { data, updateSettings } = useAuth();
  const st = data.settings;
  const on = st.push;

  return (
    <Paper>
      <TopBar title="알림 설정" />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={[styles.card, { marginTop: 22 }]}>
          <View style={styles.master}>
            <View style={{ flex: 1 }}>
              <Txt variant="bodyBold" color={colors.black}>
                알림 받기
              </Txt>
              <Txt variant="caption" color={colors.gray} style={{ marginTop: 2 }}>
                {on ? '아래에서 받을 알림을 고를 수 있어요.' : '모든 알림이 꺼져 있어요.'}
              </Txt>
            </View>
            <Toggle label="알림 받기" on={on} onChange={(v) => updateSettings({ push: v })} />
          </View>
        </View>

        {on && (
          <>
            <Txt variant="captionBold" color={colors.gray} style={styles.section}>
              적용 범위
            </Txt>
            <View style={styles.segment} accessibilityRole="radiogroup">
              {[
                { all: true, text: '모든 서클에 같게' },
                { all: false, text: '서클마다 따로' },
              ].map((o) => {
                const picked = st.applyAll === o.all;
                return (
                  <Pressable
                    key={o.text}
                    onPress={() => updateSettings({ applyAll: o.all })}
                    style={[styles.segItem, picked && styles.segOn]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: picked }}
                  >
                    <Txt variant={picked ? 'smallBold' : 'small'} color={picked ? colors.white2 : colors.gray}>
                      {o.text}
                    </Txt>
                  </Pressable>
                );
              })}
            </View>

            {st.applyAll ? (
              <PushSettings value={st} onChange={(patch) => updateSettings(patch)} off={false} cards />
            ) : (
              <Pressable
                onPress={() => router.push('/settings/groups')}
                style={({ pressed }) => [styles.card, styles.linkRow, pressed && { opacity: 0.7 }]}
                accessibilityRole="button"
                accessibilityLabel="서클별 알림 설정하기"
              >
                <View style={{ flex: 1 }}>
                  <Txt variant="body" color={colors.black}>
                    서클별 알림 설정하기
                  </Txt>
                  <Txt variant="caption" color={colors.gray} style={{ marginTop: 2 }}>
                    서클마다 받을 알림을 따로 골라요.
                  </Txt>
                </View>
                <Icon name="chevron-right" size={22} color={colors.gray} />
              </Pressable>
            )}
          </>
        )}

        <Txt variant="caption" color={colors.gray} style={styles.note}>
          서버가 없는 시연 버전이라 실제 푸시 알림은 오지 않아요. 설정 값은 이 기기에 저장돼요.
        </Txt>
      </ScrollView>
    </Paper>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 15,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: colors.white2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  master: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16 },
  section: { marginHorizontal: 26, marginTop: 24, marginBottom: 8 },
  segment: {
    flexDirection: 'row',
    marginHorizontal: 15,
    padding: 3,
    borderRadius: 22,
    backgroundColor: colors.grayLight,
  },
  segItem: { flex: 1, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: colors.main },
  linkRow: { marginTop: 14, flexDirection: 'row', alignItems: 'center', paddingVertical: 16 },
  note: { marginHorizontal: 24, marginTop: 18, lineHeight: 18 },
});
