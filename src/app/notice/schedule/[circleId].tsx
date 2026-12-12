import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { KeyboardScrollView } from '@/components/KeyboardScrollView';
import { Calendar, TimePicker } from '@/components/ClubParts';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { dateStr, parseDate, useClub } from '@/data/clubStore';
import { type KakaoPlace, searchPlaces } from '@/data/kakao';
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
  // 카카오 장소 검색 (두 글자 이상, 잠깐 멈추면 검색. 고른 장소의 이름·주소만 저장)
  const [query, setQuery] = useState('');
  const [found, setFound] = useState<{ q: string; list: KakaoPlace[] | null } | null>(null);
  const q = query.trim();
  useEffect(() => {
    if (q.length < 2) return;
    let alive = true;
    const t = setTimeout(async () => {
      const list = await searchPlaces(q);
      if (alive) setFound({ q, list });
    }, 600);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [q]);
  const results = q.length >= 2 && found?.q === q ? found.list : undefined;
  const ok = place.trim().length > 0;
  // 이미 정한 다른 회차의 교환일(지난 교환일 포함)은 달력에 파란 원으로
  const marked = (schedules[circleId] ?? [])
    .filter((x) => x.round !== r)
    .map((x) => ({ date: parseDate(x.date, x.time), label: `${x.round}차 교환일` }));

  const save = () => {
    if (!ok) return;
    const name = address.trim() ? `${place.trim()} (${address.trim()})` : place.trim();
    setExchange(circleId, {
      round: r,
      date: dateStr(when),
      time: `${pad(when.getHours())}:${pad(when.getMinutes())}`,
      place: name,
    });
    router.back();
  };

  return (
    <Paper>
      <TopBar
        title={cur ? '교환일정 수정' : '교환일정 설정'}
        right={
          <Pressable onPress={save} disabled={!ok} hitSlop={10} accessibilityRole="button">
            <Txt variant="headerBold" color={ok ? colors.black : colors.gray}>
              완료
            </Txt>
          </Pressable>
        }
      />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <KeyboardScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
          <Txt style={styles.label}>
            {isEnd ? '교환독서 종료 날짜와 시간을 선택하세요. ' : `${r}차 교환 날짜와 시간을 선택하세요. `}
            <Txt style={styles.star}>*</Txt>
          </Txt>
          {marked.length > 0 && (
            <Txt variant="caption" color={colors.gray} style={{ marginTop: 6 }}>
              파란 원은 이미 정해 둔(지난) 교환일이에요.
            </Txt>
          )}
          <View style={{ marginTop: 16 }}>
            <Calendar value={when} onChange={setWhen} marked={marked} />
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
              value={query}
              onChangeText={setQuery}
              placeholder="장소·주소 검색 예) 콘하스, 판교역로 166"
              placeholderTextColor={colors.gray}
              style={styles.search}
              returnKeyType="search"
              accessibilityLabel="장소 검색"
            />
          </View>
          {q.length >= 2 && results === undefined && (
            <Txt variant="caption" color={colors.gray} style={{ marginTop: 10, marginLeft: 6 }}>
              찾는 중…
            </Txt>
          )}
          {results === null && (
            <Txt variant="caption" color={colors.gray} style={{ marginTop: 10, marginLeft: 6 }}>
              지금은 장소 검색에 연결할 수 없어요. 아래에 장소 이름을 직접 적어 주세요.
            </Txt>
          )}
          {results && results.length === 0 && (
            <Txt variant="caption" color={colors.gray} style={{ marginTop: 10, marginLeft: 6 }}>
              검색 결과가 없어요.
            </Txt>
          )}
          {results &&
            results.slice(0, 5).map((p) => (
              <Pressable
                key={p.id}
                onPress={() => {
                  setPlace(p.name);
                  setAddress(p.address);
                  setQuery('');
                }}
                style={({ pressed }) => [styles.result, pressed && { opacity: 0.6 }]}
                accessibilityRole="button"
                accessibilityLabel={`${p.name}, ${p.address}`}
              >
                <Txt variant="bodyBold" color={colors.ink} numberOfLines={1}>
                  {p.name}
                  {!!p.category && (
                    <Txt variant="caption" color={colors.gray}>
                      {`  ${p.category}`}
                    </Txt>
                  )}
                </Txt>
                <Txt variant="small" color={colors.gray} numberOfLines={1}>
                  {p.address}
                </Txt>
              </Pressable>
            ))}
          <TextInput
            value={place}
            onChangeText={setPlace}
            placeholder="장소 이름을 입력해주세요."
            placeholderTextColor={colors.gray}
            style={styles.place}
            accessibilityLabel="장소 이름"
          />
          {!!address && (
            <Txt variant="small" color={colors.gray} style={{ marginLeft: 6 }} numberOfLines={1}>
              {address}
            </Txt>
          )}
          <Txt variant="caption" color={colors.gray} style={{ marginTop: 8, marginLeft: 6 }}>
            {isEnd
              ? '마지막 교환일이에요. 이날 도서를 원래 주인에게 돌려줘요.'
              : '이 날짜가 지나면 도서가 자동으로 다음 차례로 넘어가요.'}
          </Txt>
        </KeyboardScrollView>
      </KeyboardAvoidingView>
    </Paper>
  );
}

const styles = StyleSheet.create({
  // 입력칸처럼 보이지 않도록 진한 검정 안내 문구
  label: { fontFamily: fonts.bold, fontSize: 18, color: colors.black },
  star: { fontFamily: fonts.medium, fontSize: 20, color: colors.required },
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
    color: colors.black,
    borderBottomWidth: 1,
    borderBottomColor: colors.ink,
    paddingVertical: 6,
    outlineStyle: 'none',
  } as object,
  result: { paddingVertical: 10, paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: colors.grayMid, gap: 2 },
  place: {
    marginTop: 18,
    marginLeft: 6,
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.black,
    paddingVertical: 6,
    outlineStyle: 'none',
  } as object,
});
