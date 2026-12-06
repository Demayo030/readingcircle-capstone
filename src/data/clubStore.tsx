import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { books, circleOfBook, circles, memberById } from './seed';
import type { Book, Circle, CoverKey, MemberId } from './types';

/**
 * 서클 단위 설정 저장소 (기기 안 저장):
 * - 새 서클 만들기로 생긴 서클·도서
 * - 서클별 펜 색 (펜 색은 서클 안에서만 쓰는 값)
 * - 서클 공지 (서클당 하나, 수정만 가능) / 교환일정
 *
 * 기존 화면들은 seed의 books·circles 배열과 bookById()·circleOfBook()을 그대로 쓰므로,
 * 새로 만든 서클·도서를 그 배열에 넣어 두어 seed.ts를 고치지 않고도 찾을 수 있게 한다.
 */
const STORAGE_KEY = 'reading-circle/club';
const CLUB_VERSION = 1;

/** 새서클만들기_펜색깔설정 (104:10262)의 14색. 예시 멤버 4색을 포함한다. */
export const PEN_PALETTE = [
  '#BE4B4D', '#C35E32', '#E3C46A', '#6B7A3E', '#4D7F51', '#23955A', '#35438B',
  '#3F3A33', '#8A8A8A', '#8E44A0', '#E26BA8', '#5BC8D5', '#7A4E35', '#4A2F2F',
];

/** 도서 검색용 목록 (서버가 없어 앱에 표지가 있는 책만) */
export const BOOK_CATALOG: { cover: CoverKey; title: string; author: string; totalPages: number; year: string }[] = [
  { cover: 'honmono', title: '혼모노', author: '성해나', totalPages: 342, year: '2025' },
  { cover: 'pyeonuijeom', title: '불편한 편의점', author: '김호연', totalPages: 268, year: '2021' },
  { cover: '7nyeon', title: '7년의 밤', author: '정유정', totalPages: 523, year: '2011' },
  { cover: 'geupryu', title: '급류', author: '정대건', totalPages: 300, year: '2022' },
  { cover: 'almond', title: '아몬드', author: '손원평', totalPages: 264, year: '2017' },
  { cover: 'dallergut', title: '달러구트 꿈 백화점', author: '이미예', totalPages: 300, year: '2020' },
  { cover: 'hyunam', title: '어서 오세요, 휴남동 서점입니다', author: '황보름', totalPages: 368, year: '2022' },
  { cover: 'farewell', title: '작별인사', author: '김영하', totalPages: 308, year: '2022' },
];

export interface Notice {
  title: string;
  body: string;
  updatedAt: string;
  authorId: MemberId;
}

export interface Exchange {
  /** 몇 차 교환일인지 (이 날 책이 round차로 넘어간다) */
  round: number;
  /** 'YYYY.MM.DD' */
  date: string;
  /** 'HH:MM' (24시간) */
  time: string;
  place: string;
}

interface ClubData {
  version: number;
  customCircles: Circle[];
  customBooks: Book[];
  pens: Record<string, Partial<Record<MemberId, string>>>;
  /** 서클 안에서만 쓰는 닉네임 */
  nicks: Record<string, Partial<Record<MemberId, string>>>;
  /** 모임 이름·표지 수정 (예시 서클 포함) */
  edits: Record<string, { name?: string; coverUri?: string; coverArt?: Circle['coverArt'] }>;
  /** 해체한 서클 */
  removed: string[];
  /** 교환일이 지나 자동으로 넘어간 회차 → 확인 팝업을 본 멤버 */
  exchanged: Record<string, { round: number; seen: MemberId[] }>;
  notices: Record<string, Notice>;
  schedules: Record<string, Exchange[]>;
}

const pad = (n: number) => String(n).padStart(2, '0');
export const dateStr = (d: Date) => `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
export const parseDate = (date: string, time = '00:00') => {
  const [y, m, d] = date.split('.').map(Number);
  const [h, min] = time.split(':').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, h || 0, min || 0);
};
const daysFromNow = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return dateStr(d);
};

const createClubData = (): ClubData => ({
  version: CLUB_VERSION,
  customCircles: [],
  customBooks: [],
  pens: {},
  nicks: {},
  edits: {},
  removed: [],
  exchanged: {},
  // 예시: Figma 공지사항 화면(2:7147)
  notices: {
    maeumbap: {
      title: '전체 공지 (필독!!!)',
      body: '1. 처음 설정한 색깔 펜으로 댓글 달기\n2. 포스트잇/인덱스 ㄱㅊ, 종이에 적기도 가능!!\n3. 하이라이트 안됨 (누가 그은건지 못 알아볼듯)',
      updatedAt: '2026.09.30',
      authorId: 'yewon',
    },
  },
  schedules: {
    maeumbap: [{ round: 4, date: daysFromNow(9), time: '20:00', place: 'DDP역 카페 콘하스' }],
  },
});

/** 예시 서클의 원래 이름·표지 (수정 되돌리기용) */
const baseCircles = new Map(circles.map((c) => [c.id, { name: c.name, coverUri: c.coverUri, coverArt: c.coverArt }]));

/** seed 배열에 새 서클·도서를 반영 (같은 객체를 다시 넣지 않는다) */
function register(d: ClubData) {
  for (const b of d.customBooks) {
    const i = books.findIndex((x) => x.id === b.id);
    if (i < 0) books.push(b);
    else books[i] = b;
  }
  for (const c of d.customCircles) {
    const i = circles.findIndex((x) => x.id === c.id);
    if (i < 0) circles.push(c);
    else circles[i] = c;
  }
  // 지워진 새 서클(초기화)은 배열에서도 뺀다
  for (let i = circles.length - 1; i >= 0; i--) {
    const c = circles[i];
    if (c.id.startsWith('c-') && !d.customCircles.some((x) => x.id === c.id)) circles.splice(i, 1);
  }
  for (let i = books.length - 1; i >= 0; i--) {
    const b = books[i];
    if (b.id.startsWith('nb-') && !d.customBooks.some((x) => x.id === b.id)) books.splice(i, 1);
  }
  Object.keys(pens).forEach((k) => delete pens[k]);
  Object.assign(pens, d.pens);
  Object.keys(nicks).forEach((k) => delete nicks[k]);
  Object.assign(nicks, d.nicks ?? {});
  // 모임 이름·표지 수정은 서클 객체에 바로 반영
  for (const c of circles) {
    const base = baseCircles.get(c.id);
    const e = d.edits?.[c.id];
    if (base) Object.assign(c, base);
    if (e) Object.assign(c, e);
  }
}

const nicks: Record<string, Partial<Record<MemberId, string>>> = {};

/** 이 서클에서 보이는 이름 (닉네임이 있으면 닉네임) */
export function nameIn(id: MemberId, circleId?: string) {
  return (circleId && nicks[circleId]?.[id]) || memberById(id)?.name || '알 수 없음';
}

/** 이 책이 속한 서클 기준 이름 */
export function nameOfBook(id: MemberId, bookId?: string) {
  return nameIn(id, bookId ? circleOfBook(bookId)?.id : undefined);
}

/** 서클별 펜 색 (화면에서 바로 읽도록 모듈에 둔다) */
const pens: Record<string, Partial<Record<MemberId, string>>> = {};

/** 이 서클에서 이 멤버의 펜 색 */
export function penColor(id: MemberId, circleId?: string) {
  return (circleId && pens[circleId]?.[id]) || memberById(id)?.color || '#959595';
}

/** 이 서클의 관리자인지 (새 서클은 만든 사람, 예시 서클은 예원) */
export function isCircleAdmin(circle: Circle | undefined, id: MemberId | null | undefined) {
  if (!circle || !id) return false;
  return circle.adminId ? circle.adminId === id : !!memberById(id).isAdmin;
}

/** 이 책이 속한 서클 기준 펜 색 */
export function penOfBook(id: MemberId, bookId?: string) {
  return penColor(id, bookId ? circleOfBook(bookId)?.id : undefined);
}

export interface NewCircleInput {
  name: string;
  coverUri?: string;
  coverArt?: Circle['coverArt'];
  memberIds: MemberId[];
  myColor: string;
  myBook: CoverKey;
}

interface Club {
  ready: boolean;
  /** 화면이 새 값을 다시 읽도록 바뀔 때마다 증가 */
  version: number;
  notices: ClubData['notices'];
  schedules: ClubData['schedules'];
  createCircle: (me: MemberId, input: NewCircleInput) => string;
  /** 시연용: 초대한 멤버가 모두 참여하고 남은 책을 고른 것으로 처리 */
  joinAll: (circleId: string) => void;
  setPen: (circleId: string, id: MemberId, color: string) => void;
  setNick: (circleId: string, id: MemberId, nick: string) => void;
  editCircle: (circleId: string, e: { name?: string; coverUri?: string; coverArt?: Circle['coverArt'] }) => void;
  removeCircle: (circleId: string) => void;
  removed: string[];
  /** 교환 순서 바꾸기 (교환 시작 전, 새로 만든 서클만) */
  reorder: (circleId: string, memberIds: MemberId[]) => void;
  exchanged: ClubData['exchanged'];
  markExchanged: (circleId: string, round: number) => void;
  seeExchanged: (circleId: string, me: MemberId) => void;
  setNotice: (circleId: string, notice: Notice) => void;
  setExchange: (circleId: string, ex: Exchange) => void;
  removeExchange: (circleId: string, round: number) => void;
  resetClub: () => void;
}

const ClubContext = createContext<Club | null>(null);

export function ClubProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ClubData>(() => {
    const d = createClubData();
    register(d);
    return d;
  });
  const [ready, setReady] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as ClubData;
        if (saved.version === CLUB_VERSION) {
          register(saved);
          setData(saved);
          setVersion((v) => v + 1);
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [data, ready]);

  const update = useCallback((fn: (d: ClubData) => ClubData) => {
    setData((d) => {
      const next = fn(d);
      register(next);
      return next;
    });
    setVersion((v) => v + 1);
  }, []);

  const club = useMemo<Club>(
    () => ({
      ready,
      version,
      notices: data.notices,
      schedules: data.schedules,
      createCircle: (me, input) => {
        const id = `c-${Date.now().toString(36)}`;
        const mine = BOOK_CATALOG.find((b) => b.cover === input.myBook)!;
        const order = input.memberIds;
        const book: Book = {
          id: `nb-${id}-0`,
          title: mine.title,
          author: mine.author,
          cover: mine.cover,
          // 시계방향으로 한 칸씩 넘어간다: 내 책은 나 → 다음 사람 → …
          holders: [...order.slice(order.indexOf(me)), ...order.slice(0, order.indexOf(me))],
        };
        const circle: Circle = {
          id,
          name: input.name.trim() || '새 서클',
          date: dateStr(new Date()),
          round: 1,
          memberIds: order,
          bookIds: [book.id],
          coverArt: input.coverArt,
          coverUri: input.coverUri,
          adminId: me,
          pendingIds: order.filter((x) => x !== me),
        };
        update((d) => ({
          ...d,
          customCircles: [...d.customCircles, circle],
          customBooks: [...d.customBooks, book],
          pens: { ...d.pens, [id]: { [me]: input.myColor } },
        }));
        return id;
      },
      joinAll: (circleId) =>
        update((d) => {
          const c = d.customCircles.find((x) => x.id === circleId);
          if (!c || !c.pendingIds?.length) return d;
          const taken = new Set(d.customBooks.filter((b) => c.bookIds.includes(b.id)).map((b) => b.cover));
          const left = BOOK_CATALOG.filter((b) => !taken.has(b.cover));
          const usedColors = new Set(Object.values(d.pens[circleId] ?? {}).map((x) => x?.toUpperCase()));
          const newBooks: Book[] = [];
          const newPens: Partial<Record<MemberId, string>> = { ...d.pens[circleId] };
          c.pendingIds.forEach((id, i) => {
            const pick = left[i % left.length];
            const k = c.memberIds.indexOf(id);
            newBooks.push({
              id: `nb-${circleId}-${k}`,
              title: pick.title,
              author: pick.author,
              cover: pick.cover,
              holders: [...c.memberIds.slice(k), ...c.memberIds.slice(0, k)],
            });
            // 멤버 기본 색이 이미 쓰이면 팔레트에서 안 쓰인 색
            let color = memberById(id).color;
            if (usedColors.has(color.toUpperCase())) color = PEN_PALETTE.find((p) => !usedColors.has(p.toUpperCase())) ?? color;
            usedColors.add(color.toUpperCase());
            newPens[id] = color;
          });
          // 자리 순서대로 책 정렬
          const allBooks = [...d.customBooks.filter((b) => c.bookIds.includes(b.id)), ...newBooks].sort(
            (a, b) => c.memberIds.indexOf(a.holders[0]) - c.memberIds.indexOf(b.holders[0]),
          );
          const joined: Circle = { ...c, bookIds: allBooks.map((b) => b.id), pendingIds: [] };
          return {
            ...d,
            customCircles: d.customCircles.map((x) => (x.id === circleId ? joined : x)),
            customBooks: [...d.customBooks, ...newBooks],
            pens: { ...d.pens, [circleId]: newPens },
          };
        }),
      removed: data.removed ?? [],
      exchanged: data.exchanged ?? {},
      setNick: (circleId, id, nick) =>
        update((d) => ({ ...d, nicks: { ...d.nicks, [circleId]: { ...d.nicks?.[circleId], [id]: nick.trim() || undefined } } })),
      editCircle: (circleId, e) =>
        update((d) => {
          // 새로 만든 서클은 저장된 서클 자체를 고친다
          if (d.customCircles.some((c) => c.id === circleId)) {
            return { ...d, customCircles: d.customCircles.map((c) => (c.id === circleId ? { ...c, ...e } : c)) };
          }
          return { ...d, edits: { ...d.edits, [circleId]: { ...d.edits?.[circleId], ...e } } };
        }),
      removeCircle: (circleId) => update((d) => ({ ...d, removed: [...(d.removed ?? []), circleId] })),
      reorder: (circleId, memberIds) =>
        update((d) => {
          const c = d.customCircles.find((x) => x.id === circleId);
          if (!c) return d;
          // 각자 고른 책은 그대로, 넘겨받는 순서만 새 자리 순서로
          const books = d.customBooks.map((b) => {
            if (!c.bookIds.includes(b.id)) return b;
            const owner = b.holders[0];
            const k = memberIds.indexOf(owner);
            return { ...b, holders: [...memberIds.slice(k), ...memberIds.slice(0, k)] };
          });
          const bookIds = [...c.bookIds].sort(
            (a, b) => memberIds.indexOf(books.find((x) => x.id === a)!.holders[0]) - memberIds.indexOf(books.find((x) => x.id === b)!.holders[0]),
          );
          return {
            ...d,
            customBooks: books,
            customCircles: d.customCircles.map((x) => (x.id === circleId ? { ...x, memberIds, bookIds } : x)),
          };
        }),
      markExchanged: (circleId, round) => update((d) => ({ ...d, exchanged: { ...d.exchanged, [circleId]: { round, seen: [] } } })),
      seeExchanged: (circleId, me) =>
        update((d) => {
          const e = d.exchanged?.[circleId];
          if (!e || e.seen.includes(me)) return d;
          return { ...d, exchanged: { ...d.exchanged, [circleId]: { ...e, seen: [...e.seen, me] } } };
        }),
      setPen: (circleId, id, color) => update((d) => ({ ...d, pens: { ...d.pens, [circleId]: { ...d.pens[circleId], [id]: color } } })),
      setNotice: (circleId, notice) => update((d) => ({ ...d, notices: { ...d.notices, [circleId]: notice } })),
      setExchange: (circleId, ex) =>
        update((d) => {
          const list = (d.schedules[circleId] ?? []).filter((x) => x.round !== ex.round);
          return { ...d, schedules: { ...d.schedules, [circleId]: [...list, ex].sort((a, b) => a.round - b.round) } };
        }),
      removeExchange: (circleId, round) =>
        update((d) => ({ ...d, schedules: { ...d.schedules, [circleId]: (d.schedules[circleId] ?? []).filter((x) => x.round !== round) } })),
      resetClub: () => update(() => createClubData()),
    }),
    [data, ready, update, version],
  );

  return <ClubContext.Provider value={club}>{children}</ClubContext.Provider>;
}

export function useClub() {
  const c = useContext(ClubContext);
  if (!c) throw new Error('useClub must be used inside ClubProvider');
  return c;
}
