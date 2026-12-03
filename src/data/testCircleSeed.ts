import type { Book, Circle, MemberId, Post, Reply } from './types';

/**
 * 리포트 플로우 시연용 더미 서클 'archiving test'.
 * - 교환 4차까지 끝났고 교환일(2026.10.29)도 지나, 관리자(예원)가 '교환독서 종료하기'를 누를 수 있는 상태
 * - 현행 '마음밥'(교환 3차)과 섞이지 않도록 책·게시물을 따로 둔다. 책 내용은 마음밥과 같은 네 권.
 */

export const TEST_CIRCLE_ID = 'archiving-test';

export const testBooks: Book[] = [
  { id: 't-honmono', title: '혼모노', author: '성해나', totalPages: 342, cover: 'honmono', holders: ['yewon', 'jisu', 'hwayeon', 'minji'] },
  { id: 't-pyeonuijeom', title: '불편한 편의점', author: '김호연', totalPages: 268, cover: 'pyeonuijeom', holders: ['jisu', 'hwayeon', 'minji', 'yewon'] },
  { id: 't-7nyeon', title: '7년의 밤', author: '정유정', totalPages: 523, cover: '7nyeon', holders: ['hwayeon', 'minji', 'yewon', 'jisu'] },
  { id: 't-geupryu', title: '급류', author: '정대건', totalPages: 300, cover: 'geupryu', holders: ['minji', 'yewon', 'jisu', 'hwayeon'] },
];

export const testCircle: Circle = {
  id: TEST_CIRCLE_ID,
  name: 'archiving test',
  date: '2026.10.29',
  period: '2026.09.30~2026.10.29',
  round: 4,
  readingDone: true,
  memberIds: ['yewon', 'jisu', 'hwayeon', 'minji'],
  bookIds: testBooks.map((b) => b.id),
};

/** 마음밥 혼모노 게시물 중 이 서클에도 넣을 것 (원래 id → 이 서클에서의 작성자) */
const HONMONO_COPY: Record<string, MemberId> = {
  'a-yewon-3': 'yewon',
  'a-hwayeon-3': 'hwayeon',
  'a-jisu-10': 'minji',
  'a-hwayeon-17': 'hwayeon',
  'a-jisu-32': 'jisu',
  'a-yewon-44': 'yewon',
  'a-hwayeon-36': 'minji',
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
  ['t-pyeonuijeom', 88, 'minji', 'comment', 'sad', '여기서 울컥했어', '편의점이 이렇게 따뜻한 공간일 줄이야'],
  ['t-pyeonuijeom', 140, 'hwayeon', 'question', undefined, '다들 최애 손님 누구야?', '나는 단연 오 여사님'],
  ['t-7nyeon', 33, 'hwayeon', 'comment', 'surprised', '첫 장면부터 소름', '긴장감 미쳤다 진짜'],
  ['t-7nyeon', 210, 'yewon', 'comment', 'frustrated', '숨 막혀서 쉬어감', '한 번에 못 읽겠어…'],
  ['t-7nyeon', 377, 'minji', 'comment', 'angry', '이건 용서가 안 돼', '이 장면은 다시 봐도 화난다'],
  ['t-geupryu', 21, 'jisu', 'comment', 'sad', '도담이랑 해솔이…', '시작부터 마음이 아프다'],
  ['t-geupryu', 154, 'yewon', 'comment', 'fun', '이 대화 너무 귀여워', '풋풋해서 웃음 나옴'],
  ['t-geupryu', 260, 'minji', 'question', undefined, '결말 어떻게 생각해?', '나는 열린 결말이라 좋았어'],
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
    ['t-extra-1', 'minji', '독고 씨 최고'],
    ['t-extra-1', 'yewon', '말투 따라 하게 된다'],
    ['t-extra-2', 'jisu', '나도 울컥했어'],
    ['t-extra-3', 'yewon', '난 시현이!'],
    ['t-extra-3', 'minji', '오 여사님 인정'],
    ['t-extra-6', 'hwayeon', '이건 진짜 용서 안 됨'],
    ['t-extra-6', 'jisu', '다시 읽어도 화나'],
    ['t-extra-9', 'yewon', '나도 열린 결말 좋아'],
    ['t-extra-9', 'jisu', '난 좀 더 보여줬으면 했어'],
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
