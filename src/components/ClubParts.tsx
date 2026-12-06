import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { PEN_PALETTE } from '@/data/clubStore';
import { colors, fonts } from '@/theme/tokens';
import { Icon } from './Icon';
import { Txt } from './Txt';

const card = {
  backgroundColor: colors.white2,
  borderRadius: 9,
  shadowColor: '#000',
  shadowOpacity: 0.25,
  shadowRadius: 4,
  shadowOffset: { width: 0, height: 0 },
  elevation: 3,
} as const;

/**
 * 펜 색 고르기 (새서클만들기_펜색깔설정 104:10262): 카드 안에 7×2 원.
 * taken: 같은 서클의 다른 멤버가 쓰는 색 (고를 수 없음)
 */
export function PenPalette({ value, onChange, taken = [], s = 1 }: { value: string | null; onChange: (c: string) => void; taken?: string[]; s?: number }) {
  const takenSet = new Set(taken.map((c) => c.toUpperCase()));
  const d = 41 * s;
  return (
    <View style={[card, styles.palette, { paddingVertical: 29 * s, paddingHorizontal: 17 * s, rowGap: 9 * s }]}>
      {PEN_PALETTE.map((c) => {
        const isTaken = takenSet.has(c.toUpperCase());
        const on = value?.toUpperCase() === c.toUpperCase();
        return (
          <Pressable
            key={c}
            disabled={isTaken}
            onPress={() => onChange(c)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on, disabled: isTaken }}
            accessibilityLabel={isTaken ? `${c}, 다른 멤버가 쓰는 색` : c}
            style={{ width: `${100 / 7}%`, alignItems: 'center' }}
          >
            <View style={{ width: d, height: d, borderRadius: d / 2, backgroundColor: c, opacity: isTaken ? 0.25 : 1, alignItems: 'center', justifyContent: 'center' }}>
              {isTaken && <View style={[styles.slash, { height: d + 4 }]} />}
            </View>
            {on && (
              <View style={[styles.check, { right: 2 * s, top: -4 * s }]}>
                <Icon name="check" size={14} color={colors.white2} />
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const WEEK_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** 교환일정 설정(2:7188)의 달력. 오늘 이전 날짜는 고를 수 없다. */
export function Calendar({ value, onChange }: { value: Date; onChange: (d: Date) => void }) {
  const [view, setView] = useState(() => new Date(value.getFullYear(), value.getMonth(), 1));
  const [today] = useState(() => {
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime();
  });
  const first = view.getDay();
  const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const move = (n: number) => setView(new Date(view.getFullYear(), view.getMonth() + n, 1));

  return (
    <View style={[styles.cal]}>
      <View style={styles.calHead}>
        <Txt variant="bodyBold" color={colors.black}>
          {`${value.getDate()} ${MONTH_EN[value.getMonth()]}, ${String(value.getFullYear()).slice(2)} `}
          <Txt variant="body" color={colors.gray}>
            {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][value.getDay()]}
          </Txt>
        </Txt>
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <Pressable onPress={() => move(-1)} hitSlop={8} accessibilityLabel="이전 달">
            <Icon name="chevron-left" size={24} color={colors.ink} />
          </Pressable>
          <Pressable onPress={() => move(1)} hitSlop={8} accessibilityLabel="다음 달">
            <Icon name="chevron-right" size={24} color={colors.ink} />
          </Pressable>
        </View>
      </View>
      <Txt variant="small" color={colors.gray} style={{ marginTop: 2, marginBottom: 6 }}>
        {`${view.getFullYear()}년 ${view.getMonth() + 1}월`}
      </Txt>
      <View style={styles.week}>
        {WEEK_EN.map((w) => (
          <Txt key={w} variant="small" color={colors.gray} style={styles.cellText}>
            {w}
          </Txt>
        ))}
      </View>
      <View style={styles.grid}>
        {cells.map((n, i) => {
          if (!n) return <View key={i} style={styles.cell} />;
          const date = new Date(view.getFullYear(), view.getMonth(), n);
          const past = date.getTime() < today;
          const on = date.toDateString() === value.toDateString();
          return (
            <Pressable
              key={i}
              disabled={past}
              onPress={() => onChange(new Date(date.getFullYear(), date.getMonth(), date.getDate(), value.getHours(), value.getMinutes()))}
              style={styles.cell}
              accessibilityRole="button"
              accessibilityState={{ selected: on, disabled: past }}
              accessibilityLabel={`${view.getMonth() + 1}월 ${n}일`}
            >
              <View style={[styles.day, on && { backgroundColor: colors.black }]}>
                <Txt style={{ fontFamily: fonts.medium, fontSize: 16 }} color={on ? colors.white : past ? colors.grayMid : colors.black}>
                  {n}
                </Txt>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** 시간 고르기: 오전/오후 · 시 · 분(5분 단위). 위아래 값을 옅게 보여 주는 휠 모양 */
export function TimePicker({ value, onChange }: { value: Date; onChange: (d: Date) => void }) {
  const h = value.getHours();
  const pm = h >= 12;
  const h12 = h % 12 || 12;
  const m = value.getMinutes();
  const set = (hh: number, mm: number) => {
    const d = new Date(value);
    d.setHours(((hh % 24) + 24) % 24, ((mm % 60) + 60) % 60);
    onChange(d);
  };
  const col = (prev: string, cur: string, next: string, up: () => void, down: () => void, label: string) => (
    <View style={styles.col}>
      <Pressable onPress={up} hitSlop={6} accessibilityLabel={`${label} 이전`}>
        <Txt style={styles.dim}>{prev}</Txt>
      </Pressable>
      <Txt style={styles.cur}>{cur}</Txt>
      <Pressable onPress={down} hitSlop={6} accessibilityLabel={`${label} 다음`}>
        <Txt style={styles.dim}>{next}</Txt>
      </Pressable>
    </View>
  );
  const p2 = (n: number) => String(n).padStart(2, '0');
  const hourOf = (n: number) => String(((n - 1 + 12) % 12) + 1);
  return (
    <View style={styles.time}>
      {col(pm ? 'AM' : '', pm ? 'PM' : 'AM', pm ? '' : 'PM', () => pm && set(h - 12, m), () => !pm && set(h + 12, m), '오전 오후')}
      {col(hourOf(h12 - 1), String(h12), hourOf(h12 + 1), () => set(h - 1, m), () => set(h + 1, m), '시')}
      <Txt style={[styles.cur, { marginTop: 25 }]}>:</Txt>
      {col(p2((m + 55) % 60), p2(m), p2((m + 5) % 60), () => set(h, m - 5), () => set(h, m + 5), '분')}
    </View>
  );
}

const styles = StyleSheet.create({
  palette: { flexDirection: 'row', flexWrap: 'wrap' },
  slash: { width: 2, backgroundColor: colors.white2, transform: [{ rotate: '45deg' }] },
  check: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.main,
    borderWidth: 1.5,
    borderColor: colors.white2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cal: { ...card, borderRadius: 12, paddingHorizontal: 12, paddingTop: 14, paddingBottom: 8 },
  calHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  week: { flexDirection: 'row' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, height: 46, alignItems: 'center', justifyContent: 'center' },
  cellText: { width: `${100 / 7}%`, textAlign: 'center' },
  day: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  time: { flexDirection: 'row', justifyContent: 'center', gap: 22 },
  col: { alignItems: 'center', gap: 2, minWidth: 34 },
  dim: { fontFamily: fonts.medium, fontSize: 20, color: colors.ink, opacity: 0.23, height: 24 },
  cur: { fontFamily: fonts.medium, fontSize: 20, color: colors.ink, opacity: 0.7 },
});
