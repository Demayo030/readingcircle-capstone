import { colors } from '@/theme/tokens';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { books, circleOfBook, circles, memberById } from './seed';
import { TEST_CIRCLE_ID } from './testCircleSeed';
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
const CLUB_VERSION = 6;

/** 새서클만들기_펜색깔설정 (104:10262)의 14색. 예시 멤버 4색을 포함한다. */
export const PEN_PALETTE = [
  '#BE4B4D',
  '#C35E32',
  '#E3C46A',
  '#6B7A3E',
  '#4D7F51',
  '#23955A',
  '#35438B',
  '#3F3A33',
  '#8A8A8A',
  '#8E44A0',
  '#E26BA8',
  '#5BC8D5',
  '#7A4E35',
  '#4A2F2F',
];

/** 도서 검색에서 고른 책 (앱에 든 책 또는 카카오 도서 검색 결과) */
export interface BookPick {
  /** 앱 책은 표지 키, 카카오 결과는 ISBN */
  key: string;
  title: string;
  author: string;
  cover: CoverKey;
  coverUrl?: string;
  year?: string;
  publisher?: string;
}

/** 같은 책인지 (제목·지은이로 비교) */
export const sameBook = (a: { title: string; author: string }, b: { title: string; author: string }) =>
  a.title.replace(/\s/g, '') === b.title.replace(/\s/g, '') && a.author.replace(/\s/g, '') === b.author.replace(/\s/g, '');

/** 도서 검색 기본 목록 (인터넷이 안 될 때도 쓰는 앱 내장 책) */
export const BOOK_CATALOG: (BookPick & { totalPages: number; year: string })[] = (
  [
    { cover: 'honmono', title: '혼모노', author: '성해나', totalPages: 342, year: '2025' },
    { cover: 'pyeonuijeom', title: '불편한 편의점', author: '김호연', totalPages: 268, year: '2021' },
    { cover: '7nyeon', title: '7년의 밤', author: '정유정', totalPages: 523, year: '2011' },
    { cover: 'geupryu', title: '급류', author: '정대건', totalPages: 300, year: '2022' },
    { cover: 'almond', title: '아몬드', author: '손원평', totalPages: 264, year: '2017' },
    { cover: 'dallergut', title: '달러구트 꿈 백화점', author: '이미예', totalPages: 300, year: '2020' },
    { cover: 'hyunam', title: '어서 오세요, 휴남동 서점입니다', author: '황보름', totalPages: 368, year: '2022' },
    { cover: 'farewell', title: '작별인사', author: '김영하', totalPages: 308, year: '2022' },
  ] as { cover: CoverKey; title: string; author: string; totalPages: number; year: string }[]
).map((b) => ({ ...b, key: b.cover }));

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
  /** 서클 이름·표지 수정 (예시 서클 포함) */
  edits: Record<string, { name?: string; coverUri?: string; coverArt?: Circle['coverArt']; memberIds?: MemberId[] }>;
  /** 해체한 서클 */
  removed: string[];
  /** 교환 순서를 바꿔 다시 정한 책별 차례 (예시 책 포함) */
  holders: Record<string, MemberId[]>;
  /** 초대 팝업을 이미 본 멤버 (서클별) */
  inviteSeen: Record<string, MemberId[]>;
  /** 알림창에서 이미 확인한 알림 (멤버별 알림 키) */
  notiSeen?: Record<MemberId, string[]>;
  /** 교환일이 지나 자동으로 넘어간 회차 → 확인 팝업을 본 멤버 */
  /** 서클별 가장 최근 교환 완료: 회차, 확인한 멤버, 완료 시각 (표지 빨간 점·알림창·입장 팝업) */
  exchanged: Record<string, { round: number; seen: MemberId[]; at?: number }>;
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
  holders: {},
  inviteSeen: {},
  exchanged: seedExchanged(),
  // 예시: Figma 공지사항 화면(2:7147)
  notices: {
    maeumbap: {
      title: '전체 공지 (필독!!!)',
      body: [
        '1. 처음 설정한 색깔 펜으로 댓글 달기',
        '2. 포스트잇/인덱스 ㄱㅊ, 종이에 적기도 가능!!',
        '3. 하이라이트 안됨 (누가 그은건지 못 알아볼듯)',
        '4. 교환일까지 다 못 읽었으면 하루 전까지 단톡에 말해주기',
        '5. 책은 소중히! 음료 조심, 페이지 접지 않기',
        '6. 교환 장소·시간은 아래 일정 확인, 늦으면 미리 연락',
        '7. 마지막 교환 끝나면 리포트 쓰고 다 같이 뒷풀이🍻',
      ].join('\n'),
      updatedAt: '2026.09.30',
      authorId: 'yewon',
    },
  },
  schedules: {
    // 3차 교환은 이미 지났고(지금 3차 읽는 중), 4차 교환일이 다가온다
    maeumbap: [
      { round: 3, date: daysFromNow(-12), time: '19:00', place: '성수역 카페 어니언' },
      { round: 4, date: daysFromNow(9), time: '20:00', place: 'DDP역 카페 콘하스' },
    ],
  },
});

/** 예시 서클의 원래 이름·표지 (수정 되돌리기용) */
const baseCircles = new Map(
  circles.map((c) => [c.id, { name: c.name, coverUri: c.coverUri, coverArt: c.coverArt, memberIds: [...c.memberIds] }]),
);
/** 예시 책의 원래 차례 */
const baseHolders = new Map(books.map((b) => [b.id, [...b.holders]]));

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
  // 서클 이름·표지 수정은 서클 객체에 바로 반영
  for (const c of circles) {
    const base = baseCircles.get(c.id);
    const e = d.edits?.[c.id];
    if (base) Object.assign(c, base);
    if (e) Object.assign(c, e);
  }
  // 교환 순서 변경으로 바뀐 책 차례
  for (const b of books) {
    const base = baseHolders.get(b.id);
    if (base) b.holders = [...base];
    const h = d.holders?.[b.id];
    if (h) b.holders = [...h];
  }
}

/**
 * 교환 순서를 바꿨을 때 남은 회차의 책 차례를 다시 정한다.
 * 이미 지난 회차와 지금 회차(round)는 그대로 두고, 다음 회차부터 새 자리 순서대로 시계방향으로 넘긴다.
 * 그렇게 넘겼을 때 이미 읽은 책을 또 받게 되는 사람이 생기면, 아직 안 읽은 책이 돌아가도록 다른 배정을 찾는다.
 * 남은 회차를 다 채울 수 없으면 null.
 */
export function replanHolders(
  order: MemberId[],
  round: number,
  current: Record<string, MemberId[]>,
): Record<string, MemberId[]> | null {
  const ids = Object.keys(current);
  const n = order.length;
  const plan: Record<string, MemberId[]> = Object.fromEntries(ids.map((id) => [id, current[id].slice(0, round)]));
  const perms = (xs: MemberId[]): MemberId[][] =>
    xs.length <= 1 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((p) => [x, ...p]));
  const solve = (k: number): boolean => {
    if (k >= n) return true;
    // 1순위: 지금 가진 사람의 다음 자리 사람에게
    const prefer = ids.map((id) => order[(order.indexOf(plan[id][k - 1]) + 1) % n]);
    const candidates = [prefer, ...perms(order)];
    for (const cand of candidates) {
      if (new Set(cand).size !== ids.length) continue;
      if (cand.some((m, i) => plan[ids[i]].includes(m))) continue;
      ids.forEach((id, i) => plan[id].push(cand[i]));
      if (solve(k + 1)) return true;
      ids.forEach((id) => plan[id].pop());
    }
    return false;
  };
  return solve(round) ? plan : null;
}

const nicks: Record<string, Partial<Record<MemberId, string>>> = {};

/** 이 서클에서 보이는 이름 (닉네임이 있으면 닉네임) */
/** 서클 안에서도 이름은 마이페이지에서 정한 이름 하나로 통일 (서클별 닉네임 없음) */
export function nameIn(id: MemberId, _circleId?: string) {
  return memberById(id)?.name || '알 수 없음';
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
  myBook: BookPick;
}

interface Club {
  ready: boolean;
  /** 화면이 새 값을 다시 읽도록 바뀔 때마다 증가 */
  version: number;
  notices: ClubData['notices'];
  schedules: ClubData['schedules'];
  createCircle: (me: MemberId, input: NewCircleInput) => string;
  /** 초대받은 멤버가 펜 색·책을 정하고 참여 */
  joinMember: (circleId: string, id: MemberId, color: string, pick: BookPick) => void;
  /** 1차 교환 전, 내가 고른 책을 다른 책으로 바꾼다 (게시판 글은 그대로 남는다) */
  changeBook: (bookId: string, pick: BookPick) => void;
  inviteSeen: ClubData['inviteSeen'];
  seeInvite: (circleId: string, id: MemberId) => void;
  notiSeen: Record<MemberId, string[]>;
  /** 알림창을 열면 지금 보이는 알림을 모두 확인한 것으로 */
  seeNoti: (id: MemberId, keys: string[]) => void;
  /** 시연용: 초대한 멤버가 모두 참여하고 남은 책을 고른 것으로 처리 */
  joinAll: (circleId: string) => void;
  setPen: (circleId: string, id: MemberId, color: string) => void;
  setNick: (circleId: string, id: MemberId, nick: string) => void;
  editCircle: (circleId: string, e: { name?: string; coverUri?: string; coverArt?: Circle['coverArt'] }) => void;
  removeCircle: (circleId: string) => void;
  removed: string[];
  /** 교환 순서 바꾸기. 다음 회차부터 새 순서로 넘어간다. 불가능하면 false */
  reorder: (circleId: string, memberIds: MemberId[], round: number) => boolean;
  exchanged: ClubData['exchanged'];
  markExchanged: (circleId: string, round: number) => void;
  seeExchanged: (circleId: string, me: MemberId) => void;
  setNotice: (circleId: string, notice: Notice) => void;
  setExchange: (circleId: string, ex: Exchange) => void;
  removeExchange: (circleId: string, round: number) => void;
  resetClub: () => void;
}

/** 예시: 독서팟은 어제 저녁 마지막(3차) 교환이 끝난 상태 — 아직 아무도 확인하지 않았다 */
function seedExchanged(): ClubData['exchanged'] {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  d.setHours(20, 0, 0, 0);
  return { [TEST_CIRCLE_ID]: { round: 3, seen: [], at: d.getTime() } };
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
        let saved = JSON.parse(raw) as ClubData;
        // 1 → 2: 독서팟의 '3차 교환 완료'(어제)를 예시로 넣는다. 직접 만든 서클 등은 그대로 둔다
        if (saved.version === 1)
          saved = { ...saved, version: CLUB_VERSION, exchanged: { ...seedExchanged(), ...saved.exchanged } };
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
        const mine = input.myBook;
        const order = input.memberIds;
        const book: Book = {
          id: `nb-${id}-0`,
          title: mine.title,
          author: mine.author,
          cover: mine.cover,
          ...(mine.coverUrl ? { coverUrl: mine.coverUrl } : {}),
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
          const taken = d.customBooks.filter((b) => c.bookIds.includes(b.id));
          const left = BOOK_CATALOG.filter((b) => !taken.some((t) => sameBook(t, b)));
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
      inviteSeen: data.inviteSeen ?? {},
      notiSeen: data.notiSeen ?? {},
      seeNoti: (id, keys) =>
        update((d) => {
          const cur = d.notiSeen?.[id] ?? [];
          const add = keys.filter((k) => !cur.includes(k));
          return add.length ? { ...d, notiSeen: { ...d.notiSeen, [id]: [...cur, ...add] } } : d;
        }),
      seeInvite: (circleId, id) =>
        update((d) => {
          const cur = d.inviteSeen?.[circleId] ?? [];
          return cur.includes(id) ? d : { ...d, inviteSeen: { ...d.inviteSeen, [circleId]: [...cur, id] } };
        }),
      changeBook: (bookId, pick) =>
        update((d) => ({
          ...d,
          customBooks: d.customBooks.map((b) => {
            if (b.id !== bookId) return b;
            const { coverUrl: _old, ...rest } = b;
            void _old;
            return {
              ...rest,
              title: pick.title,
              author: pick.author,
              cover: pick.cover,
              ...(pick.coverUrl ? { coverUrl: pick.coverUrl } : {}),
            };
          }),
        })),
      joinMember: (circleId, id, color, pick) =>
        update((d) => {
          const c = d.customCircles.find((x) => x.id === circleId);
          if (!c || !c.pendingIds?.includes(id)) return d;
          const k = c.memberIds.indexOf(id);
          const book: Book = {
            id: `nb-${circleId}-${k}`,
            title: pick.title,
            author: pick.author,
            cover: pick.cover,
            ...(pick.coverUrl ? { coverUrl: pick.coverUrl } : {}),
            holders: [...c.memberIds.slice(k), ...c.memberIds.slice(0, k)],
          };
          const all = [...d.customBooks.filter((b) => c.bookIds.includes(b.id)), book].sort(
            (a, b) => c.memberIds.indexOf(a.holders[0]) - c.memberIds.indexOf(b.holders[0]),
          );
          return {
            ...d,
            customBooks: [...d.customBooks, book],
            customCircles: d.customCircles.map((x) =>
              x.id === circleId
                ? { ...x, bookIds: all.map((b) => b.id), pendingIds: (x.pendingIds ?? []).filter((p) => p !== id) }
                : x,
            ),
            pens: { ...d.pens, [circleId]: { ...d.pens[circleId], [id]: color } },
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
      // 해체: 홈에서 숨기고(예시 서클은 seed에 남으므로) 그 서클에 딸린 기록을 모두 지운다
      removeCircle: (circleId) =>
        update((d) => {
          const c = circles.find((x) => x.id === circleId);
          const bookIds = c?.bookIds ?? [];
          const drop = <T,>(rec: Record<string, T> | undefined, keys: string[]) => {
            const next = { ...rec };
            keys.forEach((k) => delete next[k]);
            return next;
          };
          return {
            ...d,
            removed: [...new Set([...(d.removed ?? []), circleId])],
            customCircles: d.customCircles.filter((x) => x.id !== circleId),
            customBooks: d.customBooks.filter((b) => !bookIds.includes(b.id)),
            pens: drop(d.pens, [circleId]),
            nicks: drop(d.nicks, [circleId]),
            edits: drop(d.edits, [circleId]),
            holders: drop(d.holders, bookIds),
            inviteSeen: drop(d.inviteSeen, [circleId]),
            exchanged: drop(d.exchanged, [circleId]),
            notices: drop(d.notices, [circleId]),
            schedules: drop(d.schedules, [circleId]),
          };
        }),
      reorder: (circleId, memberIds, round) => {
        const c = circles.find((x) => x.id === circleId);
        if (!c) return false;
        const current = Object.fromEntries(books.filter((b) => c.bookIds.includes(b.id)).map((b) => [b.id, [...b.holders]]));
        const plan = replanHolders(memberIds, round, current);
        if (!plan) return false;
        update((d) => {
          const custom = d.customCircles.some((x) => x.id === circleId);
          return {
            ...d,
            customCircles: custom ? d.customCircles.map((x) => (x.id === circleId ? { ...x, memberIds } : x)) : d.customCircles,
            customBooks: d.customBooks.map((b) => (plan[b.id] ? { ...b, holders: plan[b.id] } : b)),
            edits: custom ? d.edits : { ...d.edits, [circleId]: { ...d.edits?.[circleId], memberIds } },
            holders: {
              ...d.holders,
              ...Object.fromEntries(Object.entries(plan).filter(([id]) => !d.customBooks.some((b) => b.id === id))),
            },
          };
        });
        return true;
      },
      markExchanged: (circleId, round) =>
        update((d) => ({ ...d, exchanged: { ...d.exchanged, [circleId]: { round, seen: [], at: Date.now() } } })),
      seeExchanged: (circleId, me) =>
        update((d) => {
          const e = d.exchanged?.[circleId];
          if (!e || e.seen.includes(me)) return d;
          return { ...d, exchanged: { ...d.exchanged, [circleId]: { ...e, seen: [...e.seen, me] } } };
        }),
      setPen: (circleId, id, color) =>
        update((d) => ({ ...d, pens: { ...d.pens, [circleId]: { ...d.pens[circleId], [id]: color } } })),
      setNotice: (circleId, notice) => update((d) => ({ ...d, notices: { ...d.notices, [circleId]: notice } })),
      setExchange: (circleId, ex) =>
        update((d) => {
          const list = (d.schedules[circleId] ?? []).filter((x) => x.round !== ex.round);
          return { ...d, schedules: { ...d.schedules, [circleId]: [...list, ex].sort((a, b) => a.round - b.round) } };
        }),
      removeExchange: (circleId, round) =>
        update((d) => ({
          ...d,
          schedules: { ...d.schedules, [circleId]: (d.schedules[circleId] ?? []).filter((x) => x.round !== round) },
        })),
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

/** 배경색이 밝으면 검은 글씨, 어두우면 흰 글씨 (노랑·하늘색 펜 위 이름표·관리자 표시가 잘 보이게) */
export function inkOn(bg: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(bg.trim());
  if (!m) return colors.white2;
  const n = parseInt(m[1], 16);
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return L > 0.4 ? colors.black : colors.white2;
}
