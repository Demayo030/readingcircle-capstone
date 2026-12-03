import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { createSeedData, DATA_VERSION } from './seed';
import type { AppData, MemberId, Post, Reply } from './types';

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
  resetDemo: () => void;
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

  const store = useMemo<Store>(
    () => ({
      ready,
      data,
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
                      voterIds: o.id === optionId ? [...o.voterIds.filter((v) => v !== me), me] : o.voterIds.filter((v) => v !== me),
                    })),
                  },
            ),
          };
        }),
      setPage: (bookId, page) => update((d) => ({ ...d, pageByBook: { ...d.pageByBook, [bookId]: page } })),
      resetDemo: () => update((d) => ({ ...createSeedData(), currentUserId: d.currentUserId })),
    }),
    [data, ready, update],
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
