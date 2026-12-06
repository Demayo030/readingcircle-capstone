import { useClub } from './clubStore';
import { circleOfBook } from './seed';
import { useCircles, useStore } from './store';
import type { PostType } from './types';

export interface Noti {
  key: string;
  postId: string;
  /** 답글 알림이면 그 답글 id (눌러서 들어가면 그 답글을 잠깐 강조) */
  replyId?: string;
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

/** 예시 데이터 중 이 날짜보다 오래된 알림은 처음부터 확인한 것으로 본다 */
const SEED_FRESH_DAYS = 30;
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
  const { notiSeen } = useClub();
  const circles = useCircles();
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
        postId: post.id,
        replyId: r.id,
        title: post.type === 'question' ? '내 질문에 답글이 달렸어요.' : '내 댓글에 답글이 달렸어요.',
        preview: r.text,
        date: r.createdAt,
        ts: tsOf(r.id),
      });
    }
  }
  list.sort((a, b) => dayKey(b.date) - dayKey(a.date) || b.ts - a.ts);

  const seen = new Set(me ? (notiSeen[me] ?? []) : []);
  const old = cutoff();
  const isNew = (n: Noti) => !seen.has(n.key) && (n.ts > 0 || dayKey(n.date) >= old);
  const unseen = [
    ...list.filter(isNew).map((n) => n.key),
    ...invites.filter((c) => !seen.has(`i-${c.id}`)).map((c) => `i-${c.id}`),
  ];
  return { me, list, invites, unseen };
}
