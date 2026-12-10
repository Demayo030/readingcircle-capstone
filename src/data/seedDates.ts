import type { Book, Circle, Post, Reply } from './types';

/**
 * 예시 데이터 날짜 맞추기.
 * 댓글은 '작성자가 그 책을 들고 있던 회차' 안에, 답글은 '댓글이 달린 뒤 + 답글 쓴 사람이 그 책을 읽기 시작한 뒤'에 오도록
 * 서클별 회차 기간에 맞춰 날짜를 다시 매긴다. (원래 순서는 그대로 유지)
 */

/** 서클별 회차 기간 [시작, 끝] (끝은 다음 교환일 전날) */
export const ROUND_WINDOWS: Record<string, [string, string][]> = {
  // 현행 마음밥: 지금 3차, 4차 교환은 공지된 교환일
  maeumbap: [
    ['2026.06.01', '2026.07.31'],
    ['2026.08.01', '2026.09.30'],
    ['2026.10.01', '2026.12.15'],
    ['2026.12.16', '2027.02.15'],
  ],
  // 독서팟: 3차까지 끝나고 종료 대기
  'archiving-test': [
    ['2026.08.01', '2026.08.31'],
    ['2026.09.01', '2026.09.30'],
    ['2026.10.01', '2026.10.29'],
  ],
  // 책갈피: 완료된 교환독서
  chaekgalpi: [
    ['2026.03.02', '2026.03.24'],
    ['2026.03.25', '2026.04.16'],
    ['2026.04.17', '2026.05.09'],
    ['2026.05.10', '2026.05.31'],
  ],
};

const toDate = (s: string) => {
  const [y, m, d] = s.split('.').map(Number);
  return new Date(y, m - 1, d);
};
const pad = (n: number) => String(n).padStart(2, '0');
const toStr = (d: Date) => `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
const min = (a: Date, b: Date) => (a < b ? a : b);
const max = (a: Date, b: Date) => (a > b ? a : b);

export function alignSeedDates(posts: Post[], replies: Reply[], books: Book[], circles: Circle[]) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const bookOf = new Map(books.map((b) => [b.id, b]));
  const circleOf = (bookId: string) => circles.find((c) => c.bookIds.includes(bookId));
  const postDate = new Map<string, Date>();

  // 1) 댓글: 같은 책·같은 작성자 댓글을 원래 날짜 순서대로 그 회차 기간에 고르게 나눈다
  const groups = new Map<string, Post[]>();
  for (const p of posts) {
    const c = circleOf(p.bookId);
    if (!c || !ROUND_WINDOWS[c.id]) continue;
    const k = `${p.bookId}|${p.authorId}`;
    groups.set(k, [...(groups.get(k) ?? []), p]);
  }
  for (const list of groups.values()) {
    const p0 = list[0];
    const c = circleOf(p0.bookId)!;
    const turn = bookOf.get(p0.bookId)?.holders.indexOf(p0.authorId) ?? -1;
    const w = ROUND_WINDOWS[c.id][turn];
    if (!w) continue;
    const start = toDate(w[0]);
    // 댓글은 회차 앞쪽 3분의 2 안에 (답글이 뒤에 붙을 자리를 남긴다)
    const end = min(toDate(w[1]), addDays(now, -1));
    const span = Math.max(0, Math.floor(((end.getTime() - start.getTime()) / 86400000) * 0.66));
    const sorted = [...list].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.page - b.page);
    sorted.forEach((p, i) => {
      const d = addDays(start, 2 + Math.round((span * (i + 1)) / (sorted.length + 1)));
      p.createdAt = toStr(min(d, end));
      postDate.set(p.id, toDate(p.createdAt));
    });
  }

  // 2) 답글: 댓글 이후, 답글 쓴 사람이 그 책을 받은 뒤. 같은 댓글의 답글은 순서대로 하루씩 뒤로
  const byPost = new Map<string, Reply[]>();
  for (const r of replies) byPost.set(r.postId, [...(byPost.get(r.postId) ?? []), r]);
  for (const [postId, list] of byPost) {
    const pd = postDate.get(postId);
    const post = posts.find((p) => p.id === postId);
    if (!pd || !post) continue;
    const c = circleOf(post.bookId)!;
    const wins = ROUND_WINDOWS[c.id];
    const book = bookOf.get(post.bookId)!;
    const lastEnd = min(toDate(wins[Math.min(c.round, wins.length) - 1][1]), now);
    let prev = pd;
    list.forEach((r, i) => {
      const turn = book.holders.indexOf(r.authorId);
      const readFrom = wins[turn] ? toDate(wins[turn][0]) : pd;
      let d = max(addDays(prev, i === 0 ? 1 : 0), addDays(readFrom, 1));
      d = min(d, lastEnd);
      r.createdAt = toStr(d);
      prev = d;
    });
  }
}
