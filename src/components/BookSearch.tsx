import { fillImage } from '@/components/Paper';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { bookCover, genericCover } from '@/data/assets';
import { makeColorCover } from '@/data/colorCover';
import { BOOK_CATALOG, sameBook, type BookPick } from '@/data/clubStore';
import { searchBooks } from '@/data/kakao';
import { colors, fonts } from '@/theme/tokens';
import { Icon } from './Icon';
import { Txt } from './Txt';

/**
 * 도서 추가하기 검색 (새 서클 만들기 · 서클 참여하기 공용).
 * - 검색어가 없으면 앱에 든 책 목록
 * - 두 글자 이상 입력하면 잠깐 기다렸다가 카카오 도서 검색 (같은 검색어는 다시 부르지 않음)
 * - 인터넷·서버가 안 되면 앱에 든 책에서 찾는다
 * - 한 번 누르면 선택, 다시 누르면 선택 취소
 */
export function BookSearch({
  value,
  onChange,
  exclude = [],
}: {
  value: BookPick | null;
  onChange: (b: BookPick | null) => void;
  /** 이미 서클에서 고른 책 (목록에서 뺀다) */
  exclude?: { title: string; author: string }[];
}) {
  const [query, setQuery] = useState('');
  const [remote, setRemote] = useState<{ q: string; list: BookPick[] | null } | null>(null);
  const [loading, setLoading] = useState(false);
  const q = query.trim();

  useEffect(() => {
    if (q.length < 2) return;
    let alive = true;
    const t = setTimeout(async () => {
      setLoading(true);
      const r = await searchBooks(q);
      if (!alive) return;
      setLoading(false);
      setRemote({
        q,
        list: r
          ? r.map((b) => {
              // 앱에 표지를 등록해 둔 책(예시 서클 책)은 그 표지를 그대로 쓴다
              const known = BOOK_CATALOG.find((c) => sameBook(c, b));
              return {
                key: b.isbn,
                title: b.title,
                author: b.author,
                publisher: b.publisher,
                year: b.year,
                ...(known
                  ? { cover: known.cover }
                  : {
                      // 직접 등록하지 않은 책은 랜덤 색 표지 (같은 책은 같은 색). 웹은 제목을 적은 표지 그림까지 만든다
                      cover: genericCover(b.isbn || b.title),
                      coverUrl: makeColorCover(b.title, b.author, b.isbn || b.title),
                    }),
              };
            })
          : null,
      });
    }, 600);
    return () => {
      alive = false;
      clearTimeout(t);
      setLoading(false);
    };
  }, [q]);

  // 카카오 도서 검색 결과만 보여준다 (앱에 미리 넣어 둔 예시 책 목록은 쓰지 않는다)
  const searched = q.length >= 2 && remote?.q === q;
  const failed = searched && remote!.list === null;
  const list = searched && remote!.list ? remote!.list.filter((b) => !exclude.some((e) => sameBook(e, b))) : [];

  return (
    <View>
      <View style={styles.search}>
        <Icon name="search" size={20} color={colors.gray} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="도서 제목이나 지은이를 입력해주세요."
          placeholderTextColor={colors.gray}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          style={styles.searchInput}
          accessibilityLabel="도서 검색"
        />
        {loading && <ActivityIndicator size="small" color={colors.gray} />}
      </View>

      {/* 고른 도서는 검색어가 바뀌어도 맨 위에 남겨 둔다 */}
      {value && !list.some((b) => b.key === value.key) && <Row b={value} on onPress={() => onChange(null)} />}
      {list.map((b) => {
        const on = value?.key === b.key;
        return <Row key={b.key} b={b} on={on} onPress={() => onChange(on ? null : b)} />;
      })}
      {!loading && (q.length < 2 || (searched && list.length === 0)) && (
        <Txt variant="body" color={colors.gray} style={{ textAlign: 'center', marginTop: 30 }}>
          {q.length < 2
            ? '도서 제목이나 지은이를 두 글자 이상 입력해주세요.'
            : failed
              ? '도서 검색에 연결하지 못했어요.\n인터넷 연결을 확인하고 다시 검색해주세요.'
              : '검색 결과가 없어요.'}
        </Txt>
      )}
      {list.length > 0 && (
        <Txt variant="caption" color={colors.gray} style={{ marginTop: 16 }}>
          카카오 도서 검색 결과예요. 다시 누르면 선택이 취소돼요.
        </Txt>
      )}
    </View>
  );
}

function Row({ b, on, onPress }: { b: BookPick; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={styles.row}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      accessibilityLabel={`${b.title} ${b.author}`}
    >
      <View style={styles.cover}>
        <Image source={bookCover(b)} style={fillImage} resizeMode="cover" />
        {!b.coverUrl && (b.cover === 'blank' || b.cover.startsWith('generic')) && (
          <Txt style={[styles.coverTitle, b.cover !== 'blank' && styles.coverTitleOn]} numberOfLines={3}>
            {b.title}
          </Txt>
        )}
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Txt variant="bodyBold" color={colors.black} numberOfLines={2}>
          {b.title}
        </Txt>
        <Txt variant="small" color={colors.gray} numberOfLines={1}>
          {b.author}
        </Txt>
        <Txt variant="caption" color={colors.gray} numberOfLines={1}>
          {[b.publisher, b.year].filter(Boolean).join(' · ')}
        </Txt>
      </View>
      <View style={[styles.radio, on && { backgroundColor: colors.main, borderColor: colors.main }]}>
        {on && <Icon name="check" size={16} color={colors.white2} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
  searchInput: { flex: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.black, outlineStyle: 'none' } as object,
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.grayMid,
  },
  cover: { width: 44, height: 64, overflow: 'hidden', backgroundColor: '#E9E4DA', justifyContent: 'center' },
  coverTitleOn: { color: colors.white2, textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 3 },
  coverTitle: { fontFamily: fonts.bold, fontSize: 8, color: colors.ink, paddingHorizontal: 5 },
  radio: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
