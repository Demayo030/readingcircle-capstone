import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { showDialog } from '@/components/Dialog';
import { BookPage } from '@/components/BookPage';
import { useScale } from '@/components/Frame';
import { Icon, type IconName } from '@/components/Icon';
import { notify } from '@/components/notify';
import { PageSlider } from '@/components/PageSlider';
import { Paper } from '@/components/Paper';
import { TOP_BAR_HEIGHT, TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { bookById, hasRead } from '@/data/seed';
import { useReports } from '@/data/reportStore';
import { useCircleOfBook, useMe, useStore } from '@/data/store';
import type { PostType } from '@/data/types';
import { useLatest } from '@/hooks/useLatest';
import { colors, radius, shadow } from '@/theme/tokens';

const MENU: { type: PostType; label: string; icon: IconName }[] = [
  { type: 'comment', label: '댓글', icon: 'mood' },
  { type: 'question', label: '질문', icon: 'chat' },
  { type: 'vote', label: '투표', icon: 'archive' },
  { type: 'link', label: '링크', icon: 'attachment' },
];

/** 댓글이 없는 책에서 표지를 눌렀을 때 보여주는 빈 페이지 */
const EMPTY = -1;
const COVER = 0;

/**
 * 도서별 게시판 (1:2306 표지 / 1:2188 페이지 화면)
 * - 처음엔 표지 → 표지를 누르면 댓글이 있는 첫 페이지
 * - 하단 바는 눌러서 펼치고 접는다. 슬라이더는 댓글이 있는 페이지에서만 멈춘다.
 */
export default function BoardScreen() {
  const { bookId } = useLocalSearchParams<{ bookId: string }>();
  const book = bookById(bookId);
  const circle = useCircleOfBook(bookId);
  const me = useMe();
  const { data, setPage } = useStore();
  const s = useScale();
  const insets = useSafeAreaInsets();
  // 종료된 교환독서(아카이브룸)의 게시판은 읽기 전용
  const archived = !!useReports().reports[circle?.id ?? ''];

  // 글을 쓰고 돌아오면 store의 페이지가 바뀌므로 그 페이지로 이동한다.
  const storedPage = data.pageByBook[bookId] ?? COVER;
  const postCount = data.posts.filter((p) => p.bookId === bookId).length;
  const base = `${storedPage}:${postCount}`;
  const [view, setView] = useState({ page: COVER, base });
  const page = view.base === base ? view.page : storedPage;
  const go = (p: number) => setView({ page: p, base });

  const [barOpen, setBarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [area, setArea] = useState({ w: 0, h: 0 });

  const bookPosts = useMemo(() => data.posts.filter((p) => p.bookId === bookId), [data.posts, bookId]);
  const postPages = useMemo(() => [...new Set(bookPosts.map((p) => p.page))].sort((a, b) => a - b), [bookPosts]);
  const pagePosts = useMemo(() => bookPosts.filter((p) => p.page === page), [bookPosts, page]);

  // 슬라이더를 움직이는 동안에는 저장을 미룬다
  useEffect(() => {
    // 글을 올려서 저장된 페이지가 바뀐 뒤에는(view가 오래된 값) 예전 페이지로 덮어쓰지 않는다
    if (view.base !== base || view.page <= 0 || view.page === storedPage) return;
    const t = setTimeout(() => setPage(bookId, view.page), 400);
    return () => clearTimeout(t);
  }, [view, base, storedPage, bookId, setPage]);

  const latest = useLatest({ page, postPages, go });
  const [swipe] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 18 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderRelease: (_, g) => {
        const { page: cur, postPages: pages, go: move } = latest.current;
        if (cur <= 0 || !pages.length) return;
        const i = pages.indexOf(cur);
        if (g.dx < -50 && i < pages.length - 1) move(pages[i + 1]);
        else if (g.dx > 50) move(i > 0 ? pages[i - 1] : COVER);
      },
    }),
  );

  if (!book || !circle) {
    return (
      <Paper>
        <TopBar title="게시판" />
        <Txt style={{ padding: 16 }}>책을 찾을 수 없어요.</Txt>
      </Paper>
    );
  }

  // 자기 차례에 읽은 책만 볼 수 있다
  if (me && !hasRead(circle, book, me)) {
    return (
      <View style={styles.screen}>
        <TopBar tone="main" title={book.title} />
        <View style={styles.locked}>
          <Icon name="close" size={36} color={colors.white2} />
          <Txt variant="headerBold" color={colors.white2} style={{ textAlign: 'center' }}>
            아직 읽지 않은 책입니다.
          </Txt>
          <Txt variant="small" color={colors.white2} style={{ textAlign: 'center', opacity: 0.8 }}>
            {'자기 차례에 이 책을 읽고 나면\n게시판을 볼 수 있어요.'}
          </Txt>
        </View>
      </View>
    );
  }

  const onCover = page === COVER;
  const isEmpty = page === EMPTY;
  // Figma 하단 패널 120에는 홈 인디케이터(34)가 포함 → 펼침 86 + 안전영역. 접힘은 손잡이 + 쪽수만.
  const panelHeight = onCover ? 0 : (barOpen ? 86 : 48) + Math.max(insets.bottom, 6);

  const openFromCover = () => go(postPages[0] ?? EMPTY);

  // 1차 교환 전에는 내가 고른 책을 바꿀 수 있다
  const canChange = !!me && circle.round <= 1 && book.holders[0] === me && book.id.startsWith('nb-');
  const openBoardMenu = () =>
    showDialog({
      title: '게시판 메뉴',
      actions: [
        {
          label: '도서 변경하기',
          onPress: () =>
            canChange
              ? router.push({ pathname: '/book/change/[bookId]', params: { bookId } })
              : notify(
                  book.holders[0] !== me ? '내가 고른 도서만 바꿀 수 있어요.' : '1차 교환이 시작된 뒤에는 도서를 바꿀 수 없어요.',
                ),
        },
        { label: '댓글 모아보기', onPress: () => router.push({ pathname: '/archive/[bookId]', params: { bookId } }) },
      ],
    });

  const openWriter = (type: PostType) => {
    setMenuOpen(false);
    router.push({ pathname: '/write/[bookId]', params: { bookId, type, page: page > 0 ? String(page) : '' } });
  };

  return (
    <View style={styles.screen}>
      <TopBar
        tone="main"
        title={book.title}
        right={
          <Pressable onPress={openBoardMenu} hitSlop={10} accessibilityRole="button" accessibilityLabel="게시판 메뉴">
            <Icon name="menu" size={26} color={colors.white2} strokeWidth={2} />
          </Pressable>
        }
      />
      <View style={styles.filterRow}>
        <Pressable
          onPress={() => router.push({ pathname: '/archive/[bookId]', params: { bookId } })}
          hitSlop={10}
          accessibilityLabel="필터"
        >
          <Icon name="filter" size={26} color={colors.white2} />
        </Pressable>
      </View>

      <View
        style={[styles.pageArea, { marginBottom: onCover ? insets.top + TOP_BAR_HEIGHT + FILTER_ROW_HEIGHT : panelHeight - 20 }]}
        onLayout={(e: LayoutChangeEvent) => setArea({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
        {...swipe.panHandlers}
      >
        {area.w > 0 && (
          <BookPage
            book={book}
            variant={onCover ? 'cover' : 'page'}
            page={page}
            posts={pagePosts}
            width={area.w - 31 * s}
            height={area.h}
            scale={s}
            onPressCover={openFromCover}
            onPressPost={(p) => router.push(`/post/${p.id}`)}
            emptyHint={isEmpty ? '아직 남겨진 댓글이 없어요.\n오른쪽 아래 + 버튼으로\n첫 댓글을 작성해보세요!' : undefined}
          />
        )}
      </View>

      {menuOpen && (
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setMenuOpen(false)} accessibilityLabel="메뉴 닫기" />
      )}

      {!archived && (
        <View
          style={[styles.fabArea, { right: 16 * s, bottom: (onCover ? 12 + insets.bottom : panelHeight) + 13 * s }]}
          pointerEvents="box-none"
        >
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
            accessibilityLabel={menuOpen ? '작성 메뉴 닫기' : '댓글 작성'}
          >
            <View style={{ transform: [{ rotate: menuOpen ? '45deg' : '0deg' }] }}>
              <Icon name="plus" size={44 * s} color={colors.ink} strokeWidth={1.4} />
            </View>
          </Pressable>
        </View>
      )}

      {!onCover && (
        <View style={[styles.panel, { height: panelHeight, paddingBottom: insets.bottom }]}>
          <Pressable
            onPress={() => setBarOpen((v) => !v)}
            style={styles.panelHandle}
            accessibilityRole="button"
            accessibilityLabel={barOpen ? '페이지 이동 바 내리기' : '페이지 이동 바 올리기'}
          >
            <View style={styles.grabber} />
            {!barOpen && (
              <View style={styles.collapsedRow}>
                <Txt variant="smallBold" color={colors.ink} style={{ opacity: 0.7, letterSpacing: 0.84 }}>
                  {isEmpty ? '아직 댓글이 없어요' : `P. ${page}`}
                </Txt>
                <Icon name="chevron-up" size={20} color={colors.gray} />
              </View>
            )}
          </Pressable>
          {barOpen && (
            <View style={styles.sliderWrap}>
              {postPages.length > 0 ? (
                <PageSlider page={Math.max(page, postPages[0])} stops={postPages} onChange={go} />
              ) : (
                <Txt variant="small" color={colors.gray}>
                  댓글이 달린 페이지가 생기면 여기서 이동할 수 있어요.
                </Txt>
              )}
            </View>
          )}
        </View>
      )}
    </View>
  );
}

// 표지 화면에서 책을 화면 세로 중앙에 두기 위해 위쪽(상단바+필터줄)만큼 아래도 비운다
const FILTER_ROW_HEIGHT = 63;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.main },
  filterRow: {
    height: FILTER_ROW_HEIGHT,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  pageArea: { flex: 1, paddingLeft: 16 },
  locked: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingBottom: 80 },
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
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    ...shadow.panel,
  },
  panelHandle: { paddingTop: 8, paddingHorizontal: 17, minHeight: 44 },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: colors.grayMid },
  collapsedRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  sliderWrap: { paddingHorizontal: 17 },
});
