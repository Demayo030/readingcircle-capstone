import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookPage } from '@/components/BookPage';
import { useScale } from '@/components/Frame';
import { Icon, type IconName } from '@/components/Icon';
import { notify } from '@/components/notify';
import { PageSlider } from '@/components/PageSlider';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { bookById } from '@/data/seed';
import { useStore } from '@/data/store';
import { useLatest } from '@/hooks/useLatest';
import type { PostType } from '@/data/types';
import { colors, fonts, radius, shadow } from '@/theme/tokens';

const MENU: { type: PostType; label: string; icon: IconName }[] = [
  { type: 'comment', label: '댓글', icon: 'mood' },
  { type: 'question', label: '질문', icon: 'chat' },
  { type: 'vote', label: '투표', icon: 'archive' },
  { type: 'link', label: '링크', icon: 'attachment' },
];

/** 도서별 게시판 (1:2306 표지 / 1:2188 페이지 화면) */
export default function BoardScreen() {
  const { bookId } = useLocalSearchParams<{ bookId: string }>();
  const book = bookById(bookId);
  const { data, setPage } = useStore();
  const s = useScale();
  const insets = useSafeAreaInsets();

  const storedPage = data.pageByBook[bookId] ?? 1;
  // 슬라이더/스와이프로 움직이는 중인 페이지. 저장된 페이지가 바뀌면(글 작성 후) 저장값을 따른다.
  const [draft, setDraft] = useState<{ page: number; base: number } | null>(null);
  const page = draft && draft.base === storedPage ? draft.page : storedPage;
  const setLocalPage = (p: number) => setDraft({ page: p, base: storedPage });
  const [menuOpen, setMenuOpen] = useState(false);
  const [area, setArea] = useState({ w: 0, h: 0 });

  // 슬라이더를 움직이는 동안에는 저장을 미룬다
  useEffect(() => {
    if (!draft || draft.page === draft.base) return;
    const t = setTimeout(() => setPage(bookId, draft.page), 400);
    return () => clearTimeout(t);
  }, [draft, bookId, setPage]);

  const total = book?.totalPages ?? 1;
  const latest = useLatest({ page, setLocalPage, total });
  const [swipe] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 18 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderRelease: (_, g) => {
        const { page: cur, setLocalPage: go, total: t } = latest.current;
        if (g.dx < -50) go(Math.min(t, cur + 1));
        else if (g.dx > 50) go(Math.max(1, cur - 1));
      },
    }),
  );

  const posts = useMemo(() => data.posts.filter((p) => p.bookId === bookId && p.page === page), [data.posts, bookId, page]);

  if (!book) {
    return (
      <View style={{ flex: 1 }}>
        <TopBar title="게시판" />
        <Txt style={{ padding: 16 }}>책을 찾을 수 없어요.</Txt>
      </View>
    );
  }

  const panelHeight = 92 + insets.bottom;
  const openWriter = (type: PostType) => {
    setMenuOpen(false);
    if (type === 'question' || type === 'link') {
      notify(`${type === 'question' ? '질문' : '링크'} 작성은 다음 단계에서 추가돼요. 지금은 댓글·투표를 작성할 수 있어요.`);
      return;
    }
    router.push({ pathname: '/write/[bookId]', params: { bookId, type, page: page > 1 ? String(page) : '' } });
  };

  return (
    <View style={styles.screen}>
      <TopBar tone="main" title={book.title} />
      <View style={styles.filterRow}>
        <Pressable onPress={() => notify('필터(게시물 모아보기)는 다음 단계에서 연결돼요.')} hitSlop={10} accessibilityLabel="필터">
          <Icon name="filter" size={26} color={colors.white2} />
        </Pressable>
      </View>

      <View
        style={[styles.pageArea, { marginBottom: panelHeight - 20 }]}
        onLayout={(e: LayoutChangeEvent) => setArea({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
        {...swipe.panHandlers}
      >
        {area.w > 0 && (
          <BookPage
            book={book}
            page={page}
            posts={posts}
            width={area.w - 31 * s}
            height={area.h}
            scale={s}
            onPressPost={(p) => router.push(`/post/${p.id}`)}
          />
        )}
      </View>

      {menuOpen && <Pressable style={StyleSheet.absoluteFill} onPress={() => setMenuOpen(false)} accessibilityLabel="메뉴 닫기" />}

      <View style={[styles.fabArea, { right: 16 * s, bottom: panelHeight + 13 * s }]} pointerEvents="box-none">
        {menuOpen &&
          MENU.map((m) => (
            <Pressable
              key={m.type}
              onPress={() => openWriter(m.type)}
              style={({ pressed }) => [styles.pill, { width: 143 * s, height: 45 * s }, pressed && { opacity: 0.85 }]}
              accessibilityRole="button"
              accessibilityLabel={`${m.label} 작성`}
            >
              <Icon name={m.icon} size={18} color={colors.white2} />
              <Txt variant="bodyBold" color={colors.white2}>
                {m.label}
              </Txt>
            </Pressable>
          ))}
        <Pressable
          onPress={() => setMenuOpen((v) => !v)}
          style={[styles.fab, { width: 71 * s, height: 71 * s, borderRadius: 36 * s, marginTop: 8 * s }]}
          accessibilityRole="button"
          accessibilityLabel={menuOpen ? '작성 메뉴 닫기' : '게시물 작성'}
        >
          <View style={{ transform: [{ rotate: menuOpen ? '45deg' : '0deg' }] }}>
            <Icon name="plus" size={44 * s} color={colors.ink} strokeWidth={1.4} />
          </View>
        </Pressable>
      </View>

      <View style={[styles.panel, { height: panelHeight, paddingBottom: insets.bottom }]}>
        <PageSlider page={page} total={total} onChange={setLocalPage} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.main },
  filterRow: { height: 83 - 60 + 40, alignItems: 'flex-end', justifyContent: 'center', paddingHorizontal: 16, paddingBottom: 8 },
  pageArea: { flex: 1, paddingLeft: 16, marginTop: 0 },
  fabArea: { position: 'absolute', alignItems: 'flex-end', gap: 11 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.main,
    borderWidth: 1,
    borderColor: 'rgba(251,250,250,0.25)',
    ...shadow.fab,
  },
  fab: { backgroundColor: colors.white2, alignItems: 'center', justifyContent: 'center', ...shadow.fab },
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.white2,
    paddingHorizontal: 17,
    paddingTop: 26,
    ...shadow.panel,
  },
  label: { fontFamily: fonts.bold },
});
