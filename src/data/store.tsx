import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { useClub } from './clubStore';
import { bookById, circles as seedCircles, createSeedData, DATA_VERSION, lastRound } from './seed';
import type { AppData, Circle, MemberId, Post, Reply } from './types';

/**
 * 서버 없이 기기 안(AsyncStorage, 웹에서는 localStorage)에 모든 데이터를 저장한다.
 */
const STORAGE_KEY = 'reading-circle/data';

export const today = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`;
};

const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

interface Store {
  ready: boolean;
  data: AppData;
  login: (id: MemberId) => void;
  logout: () => void;
  addPost: (post: Omit<Post, 'id' | 'createdAt' | 'authorId'>) => void;
  addReply: (postId: string, text: string) => void;
  /** optionId가 null이면 내 투표를 취소(다시 투표하기) */
  vote: (postId: string, optionId: string | null) => void;
  setPage: (bookId: string, page: number) => void;
  /** 교환을 다음 차수로 넘긴다 (마지막 차수에서는 그대로) */
  nextRound: (circleId: string) => void;
  /** 회차를 직접 정한다 (교환 취소하기: 한 회차 되돌리기) */
  setRound: (circleId: string, round: number) => void;
  resetDemo: () => void;
  /** 서클 해체: 그 서클 도서들의 게시물·답글·페이지 기록과 회차를 지운다 */
  purgeCircle: (circleId: string, bookIds: string[]) => void;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(createSeedData);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as AppData;
        if (saved.version === DATA_VERSION) setData(saved);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [data, ready]);

  const update = useCallback((fn: (d: AppData) => AppData) => setData((d) => fn(d)), []);

  // 예시 글 중 아직 그 회차가 안 된 글(fromRound)은 숨긴다. 그 글에 달린 답글도 함께.
  const rounds = data.roundByCircle;
  const view = useMemo<AppData>(() => {
    const roundOfBook = (bookId: string) => {
      const c = seedCircles.find((x) => x.bookIds.includes(bookId));
      return c ? (rounds?.[c.id] ?? c.round) : Infinity;
    };
    const hidden = new Set(data.posts.filter((p) => p.fromRound && roundOfBook(p.bookId) < p.fromRound).map((p) => p.id));
    if (!hidden.size) return data;
    return {
      ...data,
      posts: data.posts.filter((p) => !hidden.has(p.id)),
      replies: data.replies.filter((r) => !hidden.has(r.postId)),
    };
  }, [data, rounds]);

  const store = useMemo<Store>(
    () => ({
      ready,
      data: view,
      login: (id) => update((d) => ({ ...d, currentUserId: id })),
      logout: () => update((d) => ({ ...d, currentUserId: null })),
      addPost: (input) =>
        update((d) => {
          if (!d.currentUserId) return d;
          const post: Post = { ...input, id: newId('post'), authorId: d.currentUserId, createdAt: today() };
          return { ...d, posts: [...d.posts, post], pageByBook: { ...d.pageByBook, [post.bookId]: post.page } };
        }),
      addReply: (postId, text) =>
        update((d) => {
          if (!d.currentUserId || !text.trim()) return d;
          const reply: Reply = { id: newId('reply'), postId, authorId: d.currentUserId, text: text.trim(), createdAt: today() };
          return { ...d, replies: [...d.replies, reply] };
        }),
      vote: (postId, optionId) =>
        update((d) => {
          const me = d.currentUserId;
          if (!me) return d;
          return {
            ...d,
            posts: d.posts.map((p) =>
              p.id !== postId || !p.options
                ? p
                : {
                    ...p,
                    options: p.options.map((o) => ({
                      ...o,
                      voterIds:
                        o.id === optionId ? [...o.voterIds.filter((v) => v !== me), me] : o.voterIds.filter((v) => v !== me),
                    })),
                  },
            ),
          };
        }),
      setPage: (bookId, page) => update((d) => ({ ...d, pageByBook: { ...d.pageByBook, [bookId]: page } })),
      setRound: (circleId, round) =>
        update((d) => ({ ...d, roundByCircle: { ...d.roundByCircle, [circleId]: Math.max(1, round) } })),
      nextRound: (circleId) =>
        update((d) => {
          const base = seedCircles.find((c) => c.id === circleId);
          if (!base) return d;
          const cur = d.roundByCircle?.[circleId] ?? base.round;
          const next = Math.min(lastRound(base), cur + 1);
          return { ...d, roundByCircle: { ...d.roundByCircle, [circleId]: next } };
        }),
      resetDemo: () => update((d) => ({ ...createSeedData(), currentUserId: d.currentUserId })),
      purgeCircle: (circleId, bookIds) =>
        update((d) => {
          const gone = new Set(d.posts.filter((p) => bookIds.includes(p.bookId)).map((p) => p.id));
          const pageByBook = { ...d.pageByBook };
          bookIds.forEach((b) => delete pageByBook[b]);
          const roundByCircle = { ...d.roundByCircle };
          delete roundByCircle[circleId];
          return {
            ...d,
            posts: d.posts.filter((p) => !gone.has(p.id)),
            replies: d.replies.filter((r) => !gone.has(r.postId)),
            pageByBook,
            roundByCircle,
          };
        }),
    }),
    [view, ready, update],
  );

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const s = useContext(StoreContext);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}

export function useMe() {
  return useStore().data.currentUserId;
}

/** 저장된 현재 차수를 반영한 서클 목록. 화면에서는 seed의 circles 대신 이것을 쓴다. */
export function useCircles(): Circle[] {
  const rounds = useStore().data.roundByCircle;
  // 새 서클 만들기로 생긴 서클도 seed 배열에 들어 있다 (clubStore). 바뀌면 version이 오른다.
  const { version, removed } = useClub();
  return useMemo(
    () =>
      seedCircles
        .filter((c) => !removed.includes(c.id))
        .map((c) => {
          const round = rounds?.[c.id] ?? c.round;
          // 마지막 교환을 취소해 되돌리면 '종료 대기'도 풀린다
          return { ...c, round, readingDone: !!c.readingDone && round >= lastRound(c) };
        }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rounds, version, removed],
  );
}

export function useCircle(circleId: string | undefined) {
  return useCircles().find((c) => c.id === circleId);
}

/** 이 책이 속한 서클 (현재 차수 반영) */
export function useCircleOfBook(bookId: string | undefined) {
  const all = useCircles();
  return bookId && bookById(bookId) ? all.find((c) => c.bookIds.includes(bookId)) : undefined;
}
