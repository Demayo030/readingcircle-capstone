import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Calendar, TimePicker } from '@/components/ClubParts';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { dateStr, parseDate, useClub } from '@/data/clubStore';
import { lastRound } from '@/data/seed';
import { useCircle } from '@/data/store';
import { colors, fonts } from '@/theme/tokens';

const pad = (n: number) => String(n).padStart(2, '0');

/** 교환일정 설정하기 (2:7188): 날짜·시간 + 장소 */
export default function ScheduleEdit() {
  const { circleId, round } = useLocalSearchParams<{ circleId: string; round: string }>();
  const r = Number(round) || 2;
  const { schedules, setExchange } = useClub();
  const circle = useCircle(circleId);
  const isEnd = !!circle && r > lastRound(circle);
  const cur = (schedules[circleId] ?? []).find((x) => x.round === r);
  const [when, setWhen] = useState(() => {
    if (cur) return parseDate(cur.date, cur.time);
    const d = new Date();
    d.setDate(d.getDate() + 7);
    d.setHours(20, 0, 0, 0);
    return d;
  });
  const [place, setPlace] = useState(cur?.place ?? '');
  const [address, setAddress] = useState('');
  const ok = place.trim().length > 0;

  const save = () => {
    if (!ok) return;
    const name = address.trim() ? `${place.trim()} (${address.trim()})` : place.trim();
    setExchange(circleId, { round: r, date: dateStr(when), time: `${pad(when.getHours())}:${pad(when.getMinutes())}`, place: name });
    router.back();
  };

  return (
    <Paper>
      <TopBar
        title="교환일정 설정"
        right={
          <Pressable onPress={save} disabled={!ok} hitSlop={10} accessibilityRole="button">
            <Txt variant="headerBold" color={ok ? colors.black : colors.gray}>
              완료
            </Txt>
          </Pressable>
        }
      />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
          <Txt style={styles.label}>
            {isEnd ? '교환독서 종료 날짜와 시간을 선택하세요. ' : `${r}차 교환 날짜와 시간을 선택하세요. `}
            <Txt style={styles.star}>*</Txt>
          </Txt>
          <View style={{ marginTop: 16 }}>
            <Calendar value={when} onChange={setWhen} />
          </View>
          <View style={{ marginTop: 28 }}>
            <TimePicker value={when} onChange={setWhen} />
          </View>

          <Txt style={[styles.label, { marginTop: 44 }]}>
            {'장소 이름을 입력해주세요 '}
            <Txt style={styles.star}>*</Txt>
          </Txt>
          <View style={styles.searchBox}>
            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="도로명으로 검색 예) 판교역로 166"
              placeholderTextColor="rgba(102,102,102,0.7)"
              style={styles.search}
              accessibilityLabel="도로명 주소"
            />
          </View>
          <TextInput
            value={place}
            onChangeText={setPlace}
            placeholder="장소 이름을 입력해주세요."
            placeholderTextColor={colors.gray}
            style={styles.place}
            accessibilityLabel="장소 이름"
          />
          <Txt variant="caption" color={colors.gray} style={{ marginTop: 8, marginLeft: 6 }}>
            {isEnd ? '마지막 모임 날이에요. 이날 책을 원래 주인에게 돌려줘요.' : '이 날짜가 지나면 책이 자동으로 다음 차례로 넘어가요.'}
          </Txt>
        </ScrollView>
      </KeyboardAvoidingView>
    </Paper>
  );
}

const styles = StyleSheet.create({
  label: { fontFamily: fonts.bold, fontSize: 20, color: colors.gray },
  star: { fontFamily: fonts.medium, fontSize: 20, color: '#BE4B4D' },
  searchBox: {
    marginTop: 22,
    height: 60,
    backgroundColor: colors.white2,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    elevation: 3,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  search: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.ink,
    borderBottomWidth: 1,
    borderBottomColor: colors.ink,
    paddingVertical: 6,
    outlineStyle: 'none',
  } as object,
  place: { marginTop: 18, marginLeft: 6, fontFamily: fonts.medium, fontSize: 16, color: colors.ink, paddingVertical: 6, outlineStyle: 'none' } as object,
});
