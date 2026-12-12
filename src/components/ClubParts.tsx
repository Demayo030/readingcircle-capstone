import { Component, useState, type ComponentRef } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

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
export function PenPalette({
  value,
  onChange,
  taken = [],
  labels = {},
  s = 1,
}: {
  value: string | null;
  onChange: (c: string) => void;
  taken?: string[];
  /** 이미 쓰는 색 위에 그 멤버 이름 (서클참여하기_색상설정 15:13048) */
  labels?: Record<string, string>;
  s?: number;
}) {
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
            <View
              style={{
                width: d,
                height: d,
                borderRadius: d / 2,
                backgroundColor: c,
                opacity: isTaken ? (labels[c.toUpperCase()] ? 0.9 : 0.25) : 1,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isTaken &&
                (labels[c.toUpperCase()] ? (
                  <Txt style={{ fontFamily: fonts.medium, fontSize: 10 }} color={colors.white2} numberOfLines={1}>
                    {labels[c.toUpperCase()]}
                  </Txt>
                ) : (
                  <View style={[styles.slash, { height: d + 4 }]} />
                ))}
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
export function Calendar({
  value,
  onChange,
  marked = [],
}: {
  value: Date;
  onChange: (d: Date) => void;
  /** 이미 지난(또는 다른 회차로 정해 둔) 교환일: 파란 원으로 표시 */
  marked?: { date: Date; label: string }[];
}) {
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
          const mark = marked.find((m) => m.date.toDateString() === date.toDateString());
          return (
            <Pressable
              key={i}
              disabled={past}
              onPress={() =>
                onChange(new Date(date.getFullYear(), date.getMonth(), date.getDate(), value.getHours(), value.getMinutes()))
              }
              style={styles.cell}
              accessibilityRole="button"
              accessibilityState={{ selected: on, disabled: past }}
              accessibilityLabel={`${view.getMonth() + 1}월 ${n}일${mark ? `, ${mark.label}` : ''}`}
            >
              <View
                style={[
                  styles.day,
                  !on && mark && { backgroundColor: 'rgba(53,67,139,0.16)' },
                  on && { backgroundColor: colors.black },
                ]}
              >
                <Txt
                  style={{ fontFamily: mark ? fonts.bold : fonts.medium, fontSize: 16 }}
                  color={on ? colors.white2 : mark ? colors.main : past ? colors.grayMid : colors.black}
                >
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

const ITEM = 36;

/**
 * 아이폰 알람처럼 위아래로 굴리는 휠 한 줄.
 * 손을 떼면 가장 가까운 칸에 멈추고(앱: snapToInterval, 웹: CSS scroll-snap) 그 값이 선택된다.
 * 스크롤 위치·타이머는 화면에 그리지 않는 값이라 클래스로 둔다.
 */
class Wheel extends Component<{ values: string[]; index: number; onChange: (i: number) => void; width: number; label: string }> {
  private view: ComponentRef<typeof ScrollView> | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;

  componentDidMount() {
    // 처음 값으로 맞춰 둔다
    setTimeout(() => this.view?.scrollTo({ y: this.props.index * ITEM, animated: false }), 0);
  }

  componentDidUpdate(prev: { index: number }) {
    if (prev.index !== this.props.index) this.view?.scrollTo({ y: this.props.index * ITEM, animated: true });
  }

  componentWillUnmount() {
    if (this.timer) clearTimeout(this.timer);
  }

  private settle = (y: number) => {
    const i = Math.max(0, Math.min(this.props.values.length - 1, Math.round(y / ITEM)));
    if (i !== this.props.index) this.props.onChange(i);
  };

  render() {
    const { values, index, width, label } = this.props;
    const web = Platform.OS === 'web';
    return (
      <View style={{ width, height: ITEM * 5 }} accessibilityLabel={label}>
        <ScrollView
          ref={(v) => {
            this.view = v;
          }}
          showsVerticalScrollIndicator={false}
          snapToInterval={ITEM}
          decelerationRate="fast"
          scrollEventThrottle={16}
          nestedScrollEnabled
          contentContainerStyle={{ paddingVertical: ITEM * 2 }}
          style={web ? ({ scrollSnapType: 'y mandatory' } as object) : undefined}
          onMomentumScrollEnd={(e) => this.settle(e.nativeEvent.contentOffset.y)}
          onScrollEndDrag={(e) => !web && this.settle(e.nativeEvent.contentOffset.y)}
          onScroll={(e) => {
            if (!web) return;
            // 웹은 스크롤이 멈춘 뒤 값을 정한다
            const y = e.nativeEvent.contentOffset.y;
            if (this.timer) clearTimeout(this.timer);
            this.timer = setTimeout(() => this.settle(y), 140);
          }}
        >
          {values.map((v, i) => {
            const d = Math.abs(i - index);
            return (
              <Pressable
                key={v + i}
                onPress={() => this.props.onChange(i)}
                style={[
                  { height: ITEM, alignItems: 'center', justifyContent: 'center' },
                  web && ({ scrollSnapAlign: 'center' } as object),
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected: d === 0 }}
              >
                <Txt
                  style={{
                    fontFamily: d === 0 ? fonts.bold : fonts.medium,
                    fontSize: d === 0 ? 22 : 19,
                    color: colors.ink,
                    opacity: d === 0 ? 1 : d === 1 ? 0.45 : 0.2,
                  }}
                >
                  {v}
                </Txt>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    );
  }
}

const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

/** 시간 고르기: 오전/오후 · 시 · 분(1분 단위) 휠 (아이폰 알람 시간 설정처럼) */
export function TimePicker({ value, onChange }: { value: Date; onChange: (d: Date) => void }) {
  const h = value.getHours();
  const pm = h >= 12;
  const h12 = h % 12 || 12;
  const mIdx = value.getMinutes();
  const set = (isPm: boolean, hour12: number, minIdx: number) => {
    const d = new Date(value);
    d.setHours((hour12 % 12) + (isPm ? 12 : 0), minIdx, 0, 0);
    onChange(d);
  };
  return (
    <View style={styles.time}>
      {/* 가운데 선택 줄 */}
      <View pointerEvents="none" style={[styles.band, { top: ITEM * 2, height: ITEM }]} />
      <Wheel
        label="오전 오후"
        values={['오전', '오후']}
        index={pm ? 1 : 0}
        width={70}
        onChange={(i) => set(i === 1, h12, mIdx)}
      />
      <Wheel label="시" values={HOURS} index={h12 - 1} width={60} onChange={(i) => set(pm, i + 1, mIdx)} />
      <Txt style={[styles.colon, { marginTop: ITEM * 2 + 4 }]}>:</Txt>
      <Wheel label="분" values={MINUTES} index={mIdx} width={60} onChange={(i) => set(pm, h12, i)} />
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
  time: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-start', gap: 10 },
  band: { position: 'absolute', left: 40, right: 40, borderRadius: 8, backgroundColor: 'rgba(63,58,51,0.07)' },
  colon: { fontFamily: fonts.bold, fontSize: 22, color: colors.ink },
});
