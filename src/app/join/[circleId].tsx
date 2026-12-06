import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PenPalette } from '@/components/ClubParts';
import { useScale } from '@/components/Frame';
import { Icon } from '@/components/Icon';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { coverImages } from '@/data/assets';
import { BOOK_CATALOG, nameIn, PEN_PALETTE, penColor, useClub } from '@/data/clubStore';
import { books } from '@/data/seed';
import { useCircle, useMe } from '@/data/store';
import type { CoverKey } from '@/data/types';
import { colors, fonts } from '@/theme/tokens';

/**
 * 서클 참여하기 (초대받은 멤버): 펜 색(15:13021 · 15:13048) → 내 책(도서 추가하기 15:15212) → 홈 '서클에 참여했습니다'(15:13917)
 */
export default function JoinCircle() {
  const { circleId } = useLocalSearchParams<{ circleId: string }>();
  const circle = useCircle(circleId);
  const me = useMe();
  const s = useScale();
  const insets = useSafeAreaInsets();
  const { joinMember } = useClub();
  const [step, setStep] = useState<'pen' | 'book'>('pen');
  const [query, setQuery] = useState('');
  const [book, setBook] = useState<CoverKey | null>(null);

  // 이미 참여한 멤버의 색 (이름을 그 색 위에 보여준다)
  const joined = circle?.memberIds.filter((id) => id !== me && !circle.pendingIds?.includes(id)) ?? [];
  const labels = Object.fromEntries(joined.map((id) => [penColor(id, circle!.id).toUpperCase(), nameIn(id, circle!.id)]));
  const [pen, setPen] = useState<string | null>(() => PEN_PALETTE.find((c) => !labels[c.toUpperCase()]) ?? null);

  if (!circle || !me) return null;
  if (!circle.pendingIds?.includes(me)) {
    return (
      <Paper>
        <TopBar title="서클 참여하기" />
        <Txt variant="body" color={colors.gray} style={{ padding: 24 }}>
          이미 참여한 서클이에요.
        </Txt>
      </Paper>
    );
  }

  const takenCovers = new Set(books.filter((b) => circle.bookIds.includes(b.id)).map((b) => b.cover));
  const list = BOOK_CATALOG.filter(
    (b) => !takenCovers.has(b.cover) && (!query.trim() || b.title.includes(query.trim()) || b.author.includes(query.trim())),
  );
  const valid = step === 'pen' ? !!pen : !!book;

  const next = () => {
    if (!valid) return;
    if (step === 'pen') {
      setStep('book');
      return;
    }
    joinMember(circle.id, me, pen!, book!);
    router.dismissAll();
    router.replace({ pathname: '/home', params: { joined: circle.id } });
  };

  return (
    <Paper>
      <TopBar
        title={step === 'pen' ? '서클 참여하기' : '도서 추가하기'}
        onBack={() => (step === 'book' ? setStep('pen') : router.back())}
        right={
          <Pressable onPress={next} disabled={!valid} hitSlop={10} accessibilityRole="button">
            <Txt variant="headerBold" color={valid ? colors.black : colors.gray}>
              {step === 'pen' ? '다음' : '완료'}
            </Txt>
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 40 * s, paddingBottom: insets.bottom + 40 }} keyboardShouldPersistTaps="handled">
        {step === 'pen' ? (
          <>
            <Txt style={[styles.h1, { lineHeight: 34 }]}>{`‘${circle.name}' 교환독서를 진행하며\n사용할 나만의 대표 색상을 선택해주세요.`}</Txt>
            <View style={{ marginTop: 26 * s }}>
              <PenPalette value={pen} onChange={setPen} taken={Object.keys(labels)} labels={labels} s={s} />
            </View>
            <Txt variant="caption" color={colors.gray} style={{ marginTop: 12 }}>
              이름이 적힌 색은 이미 참여한 멤버가 쓰고 있어요.
            </Txt>
          </>
        ) : (
          <>
            <Txt style={styles.h1}>도서를 추가해주세요.</Txt>
            <View style={styles.search}>
              <Icon name="search" size={20} color={colors.gray} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="책 제목이나 지은이를 입력해주세요."
                placeholderTextColor={colors.gray}
                style={styles.searchInput}
                accessibilityLabel="도서 검색"
              />
            </View>
            {list.map((b) => {
              const on = book === b.cover;
              return (
                <Pressable
                  key={b.cover}
                  onPress={() => setBook(b.cover)}
                  style={styles.row}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${b.title} ${b.author}`}
                >
                  <Image source={coverImages[b.cover]} style={{ width: 44, height: 64 }} />
                  <View style={{ flex: 1, gap: 3 }}>
                    <Txt variant="bodyBold" color={colors.black}>
                      {b.title}
                    </Txt>
                    <Txt variant="small" color={colors.gray}>
                      {b.author}
                    </Txt>
                    <Txt variant="caption" color={colors.gray}>
                      {b.year}
                    </Txt>
                  </View>
                  <View style={[styles.radio, on && { backgroundColor: colors.main, borderColor: colors.main }]}>
                    {on && <Icon name="check" size={16} color={colors.white2} />}
                  </View>
                </Pressable>
              );
            })}
            <Txt variant="caption" color={colors.gray} style={{ marginTop: 18 }}>
              내가 1차에 읽을 책이에요. 다른 멤버가 이미 고른 책은 목록에서 빠져요.
            </Txt>
          </>
        )}
      </ScrollView>
    </Paper>
  );
}

const styles = StyleSheet.create({
  h1: { fontFamily: fonts.bold, fontSize: 24, color: colors.black },
  search: {
    marginTop: 22,
    marginBottom: 6,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.grayLight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  searchInput: { flex: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.ink, outlineStyle: 'none' } as object,
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.grayMid },
  radio: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
});
