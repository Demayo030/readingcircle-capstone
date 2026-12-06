import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CompletedList } from '@/components/CompletedList';
import { Icon } from '@/components/Icon';
import { colors } from '@/theme/tokens';

/**
 * 완료된 교환독서 전체 화면 (리포트 확인 흐름에서 바로 열 때).
 * 홈에서는 같은 목록을 하단 스와이프 시트로 연다.
 */
export default function CompletedScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12 }]}>
      <View style={styles.sheet}>
        <Pressable onPress={() => router.back()} hitSlop={14} style={styles.handle} accessibilityRole="button" accessibilityLabel="닫기">
          <View style={{ transform: [{ rotate: '180deg' }] }}>
            <Icon name="chevron-up" size={18} color={colors.white2} />
          </View>
        </Pressable>
        <ScrollView contentContainerStyle={{ paddingBottom: 32 + insets.bottom }}>
          <CompletedList />
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#8E8E8E' },
  sheet: { flex: 1, backgroundColor: colors.main, borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' },
  handle: { alignSelf: 'center', paddingTop: 10, paddingBottom: 4 },
});
