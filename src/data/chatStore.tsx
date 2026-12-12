import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { MemberId } from './types';

/**
 * 서클 단체 채팅 저장소 (기기 안 저장).
 * 서버가 없어서 기기끼리 실시간으로 주고받지는 못하고,
 * 예시 멤버들이 미리 보낸 대화 + 내가 보낸 메시지 + 앱 활동(새 댓글) 카드로 실제 대화처럼 보이게 한다.
 */
const STORAGE_KEY = 'reading-circle/chat';
const CHAT_VERSION = 5;

export type ChatMessage =
  | { id: string; circleId: string; kind: 'system'; text: string; ts: number }
  | { id: string; circleId: string; kind: 'text'; authorId: MemberId; text: string; ts: number }
  | { id: string; circleId: string; kind: 'image'; authorId: MemberId; uri: string; ts: number }
  /** 댓글 공유 카드 */
  | { id: string; circleId: string; kind: 'post'; authorId: MemberId; postId: string; ts: number };

type NewMessage = { kind: 'text'; text: string } | { kind: 'image'; uri: string } | { kind: 'post'; postId: string };

const at = (date: string, hm: string) => {
  const [y, m, d] = date.split('.').map(Number);
  const [h, min] = hm.split(':').map(Number);
  return new Date(y, m - 1, d, h, min).getTime();
};

let seq = 0;
const sid = () => `seed-${++seq}`;

/** 예시 서클 '마음밥'에 미리 들어 있는 대화 (3차 교환 중) */
function seedMessages(): ChatMessage[] {
  seq = 0;
  const c = 'maeumbap';
  const t = (authorId: MemberId, date: string, hm: string, text: string): ChatMessage => ({
    id: sid(),
    circleId: c,
    kind: 'text',
    authorId,
    text,
    ts: at(date, hm),
  });
  return [
    {
      id: sid(),
      circleId: c,
      kind: 'system',
      text: '마음밥 서클이 만들어졌어요. 4명이 책 4권을 시계방향으로 돌려 읽어요.',
      ts: at('2026.06.01', '10:00'),
    },
    t('yewon', '2026.06.01', '10:02', '다들 들어왔다! 첫 책 들고 만날 날 정하자'),
    t('jisu', '2026.06.01', '10:05', '난 주말 오후면 다 괜찮아'),
    t('minji', '2026.06.01', '10:07', '토요일 2시 어때? 성수 쪽으로!'),
    t('hwayeon', '2026.06.01', '10:09', '좋아 좋아 그날 책 들고 갈게'),
    {
      id: sid(),
      circleId: c,
      kind: 'system',
      text: '2차 교환이 시작됐어요. 책이 시계방향으로 한 칸씩 넘어갔어요.',
      ts: at('2026.08.01', '09:00'),
    },
    t('hwayeon', '2026.08.01', '13:20', '3차 교환 날짜도 미리 잡아둘까? 이번엔 평일 저녁도 괜찮아?'),
    t('jisu', '2026.08.01', '13:25', '목요일 7시 이후면 가능!'),
    t('yewon', '2026.08.01', '13:31', '나도 목요일 좋아. 장소는 지난번 카페 어때?'),
    t('minji', '2026.08.01', '13:40', '오케이 그럼 9월 마지막 주 목요일로!'),
    {
      id: sid(),
      circleId: c,
      kind: 'system',
      text: '3차 교환이 시작됐어요. 책이 시계방향으로 한 칸씩 넘어갔어요.',
      ts: at('2026.10.01', '09:00'),
    },
    t('jisu', '2026.10.01', '14:10', '다들 책 잘 받았지?'),
    t('hwayeon', '2026.10.01', '14:12', '응! 이번 책은 두 달이면 넉넉할 듯'),
    t('minji', '2026.10.01', '14:15', '마지막 4차 교환은 12월 중순 어때? 연말 전에 끝내자'),
    t('yewon', '2026.10.01', '14:20', '좋아! 날짜 정해지면 공지에 일정 올려둘게'),
    t('jisu', '2026.10.05', '21:31', '장소는 DDP역 근처 어때? 다들 오기 편할 것 같아'),
    t('hwayeon', '2026.10.05', '21:40', '콘하스 괜찮다! 자리 넓어서 오래 있기 좋아'),
    t('yewon', '2026.10.05', '22:02', '그럼 콘하스로 확정! 시간은 저녁 8시 괜찮아?'),
    t('minji', '2026.10.05', '22:10', '8시 좋아 👍 끝나고 리포트 얘기도 하자'),
    // 시연용 '방금 도착한' 채팅 (어제 밤 기준) — 알림창·서클 표지·채팅 아이콘에 빨간 점이 뜬다
    { ...t('jisu', '2026.10.05', '22:10', '다음 교환 콘하스에서 8시 맞지?'), ts: recent(1, 21, 10) },
    { ...t('minji', '2026.10.05', '22:10', '응응 8시! 늦지 말기~'), ts: recent(1, 21, 14) },
  ];
}

/** n일 전 h:m 시각 */
function recent(daysAgo: number, h: number, m: number) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(h, m, 0, 0);
  return d.getTime();
}

/** 예시 대화 중 위 2개(최근 채팅)만 안 읽은 상태로 시작 */
function seedLastRead(): ChatData['lastRead'] {
  const old = new Date(2026, 9, 5, 22, 10).getTime();
  return { maeumbap: { yewon: old, jisu: recent(1, 21, 10), hwayeon: old, minji: recent(1, 21, 14) } };
}

interface ChatData {
  version: number;
  messages: ChatMessage[];
  /** 서클별로 내가 마지막으로 본 시각 */
  lastRead: Record<string, Record<string, number>>;
}

const createChatData = (): ChatData => ({ version: CHAT_VERSION, messages: seedMessages(), lastRead: seedLastRead() });

interface Chat {
  ready: boolean;
  messagesOf: (circleId: string) => ChatMessage[];
  send: (circleId: string, authorId: MemberId, msg: NewMessage) => void;
  /** 안내 메시지 (교환 시작·취소 등) */
  addSystem: (circleId: string, text: string) => void;
  markRead: (circleId: string, me: MemberId) => void;
  unreadCount: (circleId: string, me: MemberId) => number;
  /** 서클의 마지막 메시지 (다른 사람이 보낸 것 중) */
  lastFromOthers: (circleId: string, me: MemberId) => ChatMessage | undefined;
  resetChat: () => void;
  /** 서클 해체: 그 서클의 대화를 모두 지운다 */
  purgeCircle: (circleId: string) => void;
}

const ChatContext = createContext<Chat | null>(null);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ChatData>(createChatData);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as ChatData;
        if (saved.version === CHAT_VERSION) setData(saved);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [data, ready]);

  const update = useCallback((fn: (d: ChatData) => ChatData) => setData((d) => fn(d)), []);

  const chat = useMemo<Chat>(
    () => ({
      ready,
      messagesOf: (circleId) => data.messages.filter((m) => m.circleId === circleId),
      send: (circleId, authorId, msg) =>
        update((d) => {
          if (msg.kind === 'text' && !msg.text.trim()) return d;
          const base = {
            id: `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
            circleId,
            authorId,
            ts: Date.now(),
          };
          const m: ChatMessage =
            msg.kind === 'text'
              ? { ...base, kind: 'text', text: msg.text.trim() }
              : msg.kind === 'image'
                ? { ...base, kind: 'image', uri: msg.uri }
                : { ...base, kind: 'post', postId: msg.postId };
          return {
            ...d,
            messages: [...d.messages, m],
            lastRead: { ...d.lastRead, [circleId]: { ...d.lastRead[circleId], [authorId]: m.ts } },
          };
        }),
      addSystem: (circleId, text) =>
        update((d) => ({
          ...d,
          messages: [...d.messages, { id: `sys-${Date.now().toString(36)}`, circleId, kind: 'system', text, ts: Date.now() }],
        })),
      markRead: (circleId, me) =>
        update((d) => {
          const last = data.messages.filter((m) => m.circleId === circleId).reduce((a, m) => Math.max(a, m.ts), 0);
          if ((d.lastRead[circleId]?.[me] ?? 0) >= last) return d;
          return { ...d, lastRead: { ...d.lastRead, [circleId]: { ...d.lastRead[circleId], [me]: last } } };
        }),
      unreadCount: (circleId, me) => {
        const seen = data.lastRead[circleId]?.[me] ?? 0;
        return data.messages.filter((m) => m.circleId === circleId && m.ts > seen && (m.kind === 'system' || m.authorId !== me))
          .length;
      },
      lastFromOthers: (circleId, me) => {
        const list = data.messages.filter((m) => m.circleId === circleId && m.kind !== 'system' && m.authorId !== me);
        return list.reduce<ChatMessage | undefined>((a, m) => (!a || m.ts > a.ts ? m : a), undefined);
      },
      resetChat: () => setData(createChatData()),
      purgeCircle: (circleId) =>
        setData((d) => {
          const lastRead = { ...d.lastRead };
          delete lastRead[circleId];
          return { ...d, messages: d.messages.filter((m) => m.circleId !== circleId), lastRead };
        }),
    }),
    [data, ready, update],
  );

  return <ChatContext.Provider value={chat}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const c = useContext(ChatContext);
  if (!c) throw new Error('useChat must be used inside ChatProvider');
  return c;
}
