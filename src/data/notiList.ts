import { useAuth } from './authStore';
import { useChat } from './chatStore';
import { useClub } from './clubStore';
import { circleOfBook, lastRound } from './seed';
import { useReports } from './reportStore';
import { useCircles, useStore } from './store';
import type { PostType } from './types';

export interface Noti {
  key: string;
  /** 알림 설정의 어느 항목에 해당하는지 */
  kind: 'post' | 'reply' | 'chat' | 'exchange';
  circleId: string;
  /** 댓글·답글 알림이면 그 댓글 id (채팅·교환 알림은 빈 값) */
  postId: string;
  /** 답글 알림이면 그 답글 id (눌러서 들어가면 그 답글을 잠깐 강조) */
  replyId?: string;
  /** 새 게시물 알림이면 그 게시물 종류 (알림 설정에서 종류별로 켜고 끈다) */
  postType?: PostType;
  title: string;
  preview: string;
  date: string;
  /** 정렬·시간 표시용 (직접 만든 글은 id에 시각이 들어 있다) */
  ts: number;
}

const NEW_LABEL: Record<PostType, string> = {
  comment: '새 댓글이 등록되었어요.',
  question: '새 질문이 등록되었어요.',
  vote: '새 투표가 등록되었어요.',
  link: '새 링크가 등록되었어요.',
};

/** newId()로 만든 id('post-<시각36진수>-…')에서 시각을 꺼낸다. 예시 데이터는 0 */
export const tsOf = (id: string) => {
  const part = id.split('-')[1];
  const n = part ? parseInt(part, 36) : NaN;
  return Number.isFinite(n) && n > 1e12 ? n : 0;
};

const dayKey = (date: string) => Number(date.replace(/\./g, ''));
const p2 = (n: number) => String(n).padStart(2, '0');
const dateOf = (ts: number) => {
  const d = new Date(ts);
  return `${d.getFullYear()}.${p2(d.getMonth() + 1)}.${p2(d.getDate())}`;
};

/** 예시 데이터 중 이 날짜보다 오래된 알림은 처음부터 확인한 것으로 본다 */
const SEED_FRESH_DAYS = 30;
/** 최근 알림으로 볼 기준 시각 (ms) */
function recentCutoffTs() {
  return new Date().getTime() - SEED_FRESH_DAYS * 86_400_000;
}

const cutoff = () => {
  const d = new Date();
  d.setDate(d.getDate() - SEED_FRESH_DAYS);
  const p = (n: number) => String(n).padStart(2, '0');
  return dayKey(`${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`);
};

/**
 * 알림 목록 + 확인 여부.
 * - 내가 참여 중인 서클(참여 대기·종료 제외)의 새 글, 내 글에 달린 답글, 서클 초대장
 * - unseen: 아직 알림창에서 확인하지 않은 알림 키 (홈 종 아이콘의 빨간 점)
 */
export function useNotiList() {
  const { data } = useStore();
  const { notiSeen, exchanged } = useClub();
  const { data: auth, groupPush } = useAuth();
  const { unreadCount, lastFromOthers } = useChat();
  const circles = useCircles();
  const { reports } = useReports();
  const me = data.currentUserId;
  const list: Noti[] = [];
  const invites = circles.filter((c) => !!me && c.pendingIds?.includes(me));

  if (me) {
    const mine = (bookId: string) => {
      const c = circleOfBook(bookId);
      return !!c && c.memberIds.includes(me) && !c.pendingIds?.includes(me);
    };
    for (const p of data.posts) {
      if (p.authorId === me || !mine(p.bookId)) continue;
      list.push({
        key: `p-${p.id}`,
        kind: 'post',
        postType: p.type,
        circleId: circleOfBook(p.bookId)!.id,
        postId: p.id,
        title: NEW_LABEL[p.type],
        preview: p.title || p.body,
        date: p.createdAt,
        ts: tsOf(p.id),
      });
    }
    for (const r of data.replies) {
      const post = data.posts.find((p) => p.id === r.postId);
      if (!post || post.authorId !== me || r.authorId === me || !mine(post.bookId)) continue;
      list.push({
        key: `r-${r.id}`,
        kind: 'reply',
        circleId: circleOfBook(post.bookId)!.id,
        postId: post.id,
        replyId: r.id,
        title: post.type === 'question' ? '내 질문에 답글이 달렸어요.' : '내 댓글에 답글이 달렸어요.',
        preview: r.text,
        date: r.createdAt,
        ts: tsOf(r.id),
      });
    }
  }
  // 채팅(서클마다 가장 최근에 다른 멤버가 보낸 메시지 1개)과 교환 안내
  const recentFrom = recentCutoffTs();
  if (me) {
    for (const c of circles) {
      if (!c.memberIds.includes(me) || c.pendingIds?.includes(me) || reports[c.id]) continue;
      const m = lastFromOthers(c.id, me);
      if (m && m.ts > recentFrom) {
        const n = unreadCount(c.id, me);
        list.push({
          key: `c-${c.id}-${m.ts}`,
          kind: 'chat',
          circleId: c.id,
          postId: '',
          title: n > 1 ? `‘${c.name}’에 새 채팅 ${n}개가 도착했어요.` : `‘${c.name}’에 새 채팅이 도착했어요.`,
          preview: m.kind === 'text' ? m.text : '사진을 보냈어요.',
          date: dateOf(m.ts),
          ts: m.ts,
        });
      }
      // 교환 완료 (독서팟처럼 회차가 넘어간 서클)
      const ex = exchanged[c.id];
      if (ex?.at && ex.at > recentFrom) {
        list.push({
          key: `x-${c.id}-${ex.round}-${ex.at}`,
          kind: 'exchange',
          circleId: c.id,
          postId: '',
          title: `‘${c.name}’ ${ex.round}차 교환이 완료되었어요.`,
          preview: ex.round >= lastRound(c) ? '마지막 교환까지 모두 끝났어요.' : '책이 다음 차례로 넘어갔어요.',
          date: dateOf(ex.at),
          ts: ex.at,
        });
      }
    }
  }

  // 알림 설정에서 끈 항목은 알림창에도 보이지 않게 (전체 알림을 끄면 모두 숨김)
  const SETTING = { reply: 'pushReply', chat: 'pushChat', exchange: 'pushExchange' } as const;
  const POST_SETTING = { comment: 'pushComment', question: 'pushQuestion', vote: 'pushVote', link: 'pushLink' } as const;
  const allowed = (n: Noti) => {
    const st = auth.settings;
    if (!st.push) return false;
    const g = st.applyAll ? st : groupPush(n.circleId);
    const key = n.kind === 'post' ? POST_SETTING[n.postType ?? 'comment'] : SETTING[n.kind];
    return g[key] !== false;
  };
  const shown = list.filter(allowed);

  shown.sort((a, b) => dayKey(b.date) - dayKey(a.date) || b.ts - a.ts);

  const seen = new Set(me ? (notiSeen[me] ?? []) : []);
  const old = cutoff();
  const isNew = (n: Noti) =>
    !seen.has(n.key) &&
    (n.ts > 0 || dayKey(n.date) >= old) &&
    (n.kind !== 'chat' || unreadCount(n.circleId, me!) > 0) &&
    (n.kind !== 'exchange' || !exchanged[n.circleId]?.seen.includes(me!));
  const unseen = [
    ...shown.filter(isNew).map((n) => n.key),
    ...invites.filter((c) => !seen.has(`i-${c.id}`)).map((c) => `i-${c.id}`),
  ];
  return { me, list: shown, invites, unseen };
}
