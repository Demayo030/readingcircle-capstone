import type { Book, Circle, MemberId, Post, Reply } from './types';

/**
 * 리포트 플로우 시연용 더미 서클 '독서팟'.
 * - 멤버 3명(예원·지수·화연) · 책 3권. 서클 화면은 삼각형 배치
 * - 교환 3차까지 끝났고 교환일(2026.10.29)도 지나, 관리자(예원)가 '교환독서 종료하기'를 누를 수 있는 상태
 * - 현행 '마음밥'(교환 3차)과 섞이지 않도록 책·게시물을 따로 둔다.
 */

export const TEST_CIRCLE_ID = 'archiving-test';

export const testBooks: Book[] = [
  { id: 't-honmono', title: '혼모노', author: '성해나', cover: 'honmono', holders: ['yewon', 'jisu', 'hwayeon'] },
  { id: 't-pyeonuijeom', title: '불편한 편의점', author: '김호연', cover: 'pyeonuijeom', holders: ['jisu', 'hwayeon', 'yewon'] },
  { id: 't-7nyeon', title: '7년의 밤', author: '정유정', cover: '7nyeon', holders: ['hwayeon', 'yewon', 'jisu'] },
];

export const testCircle: Circle = {
  id: TEST_CIRCLE_ID,
  name: '독서팟',
  date: '2026.10.29',
  period: '2026.09.30~2026.10.29',
  round: 3,
  readingDone: true,
  coverArt: 'cake',
  memberIds: ['yewon', 'jisu', 'hwayeon'],
  bookIds: testBooks.map((b) => b.id),
};

/** 마음밥 혼모노 게시물 중 이 서클에도 넣을 것 (원래 id → 이 서클에서의 작성자) */
const HONMONO_COPY: Record<string, MemberId> = {
  'a-yewon-3': 'yewon',
  'a-hwayeon-3': 'hwayeon',
  'a-jisu-10': 'jisu',
  'a-hwayeon-17': 'hwayeon',
  'a-jisu-32': 'jisu',
  'a-yewon-44': 'yewon',
  'a-hwayeon-36': 'hwayeon',
  'a-jisu-40': 'jisu',
  'a-hwayeon-61': 'hwayeon',
  'p-yewon-85': 'yewon',
  'p-yewon-comment': 'yewon',
  'p-jisu-question': 'jisu',
  'p-hwayeon-link': 'hwayeon',
  'p-hwayeon-200': 'hwayeon',
};

/** 나머지 세 권에 멤버마다 게시물 한두 개씩 (베스트리더 게시물 고르기용) */
const extraPosts: Post[] = [
  ['t-pyeonuijeom', 12, 'jisu', 'comment', 'fun', '첫 장부터 웃겼다', '독고 씨 말투 너무 웃겨ㅋㅋ'],
  ['t-pyeonuijeom', 88, 'yewon', 'comment', 'sad', '여기서 울컥했어', '편의점이 이렇게 따뜻한 공간일 줄이야'],
  ['t-pyeonuijeom', 140, 'hwayeon', 'question', undefined, '다들 최애 손님 누구야?', '나는 단연 오 여사님'],
  ['t-7nyeon', 33, 'hwayeon', 'comment', 'surprised', '첫 장면부터 소름', '긴장감 미쳤다 진짜'],
  ['t-7nyeon', 210, 'yewon', 'comment', 'frustrated', '숨 막혀서 쉬어감', '한 번에 못 읽겠어…'],
  ['t-7nyeon', 377, 'jisu', 'comment', 'angry', '이건 용서가 안 돼', '이 장면은 다시 봐도 화난다'],
].map(([bookId, page, authorId, type, emotion, title, body], i) => ({
  id: `t-extra-${i + 1}`,
  bookId: bookId as string,
  page: page as number,
  type: type as Post['type'],
  authorId: authorId as MemberId,
  ...(emotion ? { emotion: emotion as Post['emotion'] } : {}),
  title: title as string,
  body: body as string,
  image: { kind: 'asset' as const, key: (['honmono-p120-a', 'honmono-p120-b', 'honmono-p120-c'] as const)[i % 3] },
  sticker: { x: 0.3 + (i % 3) * 0.2, y: 0.3 + (i % 2) * 0.3, rotate: i % 2 ? 10 : -10 },
  createdAt: `2026.10.${String(5 + i * 2).padStart(2, '0')}`,
}));

const extraReplies: Reply[] = (
  [
    ['t-extra-1', 'hwayeon', '나도 여기서 빵 터짐ㅋㅋ'],
    ['t-extra-1', 'yewon', '독고 씨 최고'],
    ['t-extra-1', 'yewon', '말투 따라 하게 된다'],
    ['t-extra-2', 'jisu', '나도 울컥했어'],
    ['t-extra-3', 'yewon', '난 시현이!'],
    ['t-extra-3', 'jisu', '오 여사님 인정'],
    ['t-extra-6', 'hwayeon', '이건 진짜 용서 안 됨'],
    ['t-extra-6', 'jisu', '다시 읽어도 화나'],
  ] as [string, MemberId, string][]
).map(([postId, authorId, text], i) => ({ id: `${postId}-r${i}`, postId, authorId, text, createdAt: '2026.10.20' }));

/** 마음밥 예시 게시물·답글에서 더미 서클용 게시물·답글을 만든다 */
export function makeTestCircleData(posts: Post[], replies: Reply[]) {
  const copied = posts
    .filter((p) => p.bookId === 'honmono' && HONMONO_COPY[p.id])
    .map((p) => ({ ...p, id: `t-${p.id}`, bookId: 't-honmono', authorId: HONMONO_COPY[p.id] }));
  const copiedReplies = replies
    .filter((r) => HONMONO_COPY[r.postId])
    .map((r) => ({ ...r, id: `t-${r.id}`, postId: `t-${r.postId}` }));
  return { posts: [...copied, ...extraPosts], replies: [...copiedReplies, ...extraReplies] };
}
