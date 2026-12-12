import type { CircleReportState, MemberReport } from './reportStore';
import type { Emotion, MemberId, Post, Reply } from './types';

/** 리포트 확인 화면에서 쓰는 집계 (베스트북·워스트북·도서별 평균·베스트리더) */

const entries = (state: CircleReportState) => Object.entries(state.byMember).filter((e): e is [MemberId, MemberReport] => !!e[1]);

/** 별점은 0.5 단위 */
const roundHalf = (n: number) => Math.round(n * 2) / 2;

export function bookReviews(state: CircleReportState, bookId: string) {
  return entries(state)
    .map(([memberId, r]) => ({ memberId, ...r.reviews[bookId] }))
    .filter((r) => r.rating > 0);
}

export function averageRating(state: CircleReportState, bookId: string) {
  const list = bookReviews(state, bookId);
  if (!list.length) return 0;
  return roundHalf(list.reduce((a, r) => a + r.rating, 0) / list.length);
}

/** 대표 한 줄 평: 별점이 가장 높은 총평 */
export function topReview(state: CircleReportState, bookId: string) {
  return [...bookReviews(state, bookId)].sort((a, b) => b.rating - a.rating)[0];
}

function mostVoted(votes: string[], tieBreak: (id: string) => number) {
  const count: Record<string, number> = {};
  for (const v of votes) count[v] = (count[v] ?? 0) + 1;
  return Object.keys(count).sort((a, b) => count[b] - count[a] || tieBreak(b) - tieBreak(a))[0];
}

export function bestBookId(state: CircleReportState) {
  return mostVoted(
    entries(state).map(([, r]) => r.bestBookId),
    (id) => averageRating(state, id),
  );
}

export function worstBookId(state: CircleReportState) {
  return mostVoted(
    entries(state).map(([, r]) => r.worstBookId),
    (id) => -averageRating(state, id),
  );
}

export function bestReader(state: CircleReportState) {
  const tickets = entries(state).map(([from, r]) => ({ from, ...r.bestReader }));
  const winner = mostVoted(
    tickets.map((t) => t.memberId),
    (id) => tickets.filter((t) => t.memberId === id).reduce((a, t) => a + t.rating, 0),
  ) as MemberId;
  return { memberId: winner, tickets: tickets.filter((t) => t.memberId === winner) };
}

/** 티켓을 받은 멤버 모두 (가장 많이 받은 멤버부터, 같으면 별점 합이 높은 순) */
export function readerTickets(state: CircleReportState) {
  const tickets = entries(state).map(([from, r]) => ({ from, ...r.bestReader }));
  const ids = [...new Set(tickets.map((t) => t.memberId))] as MemberId[];
  const sum = (id: MemberId) => tickets.filter((t) => t.memberId === id).reduce((a, t) => a + t.rating, 0);
  return ids
    .map((id) => ({ memberId: id, tickets: tickets.filter((t) => t.memberId === id) }))
    .sort((a, b) => b.tickets.length - a.tickets.length || sum(b.memberId) - sum(a.memberId));
}

const FEEL: Record<Emotion, string> = {
  fun: '재밌다고',
  surprised: '놀랍다고',
  sad: '슬프다고',
  angry: '화난다고',
  frustrated: '답답하다고',
};

/** 이 책 댓글의 감정 개수와 가장 많은 감정 */
export function emotionSummary(posts: Post[], bookId: string) {
  const counts: Record<Emotion, number> = { fun: 0, surprised: 0, sad: 0, angry: 0, frustrated: 0 };
  for (const p of posts) if (p.bookId === bookId && p.type === 'comment' && p.emotion) counts[p.emotion] += 1;
  const top = (Object.keys(counts) as Emotion[]).sort((a, b) => counts[b] - counts[a])[0];
  return {
    counts,
    top,
    sentence: counts[top] > 0 ? `대부분의 멤버가 해당 도서가 ${FEEL[top]} 느꼈어요.` : '아직 남겨진 게시물이 없어요.',
  };
}

/** 답글이 가장 많이 달린 댓글 */
export function mostRepliedPost(posts: Post[], replies: Reply[], bookId: string) {
  const count = (id: string) => replies.filter((r) => r.postId === id).length;
  const post = posts.filter((p) => p.bookId === bookId).sort((a, b) => count(b.id) - count(a.id))[0];
  return post ? { post, replies: count(post.id) } : undefined;
}
