import { archivePosts, archiveReplies } from './archiveSeed';
import { moreBookPosts, moreBookReplies } from './moreBooksSeed';
import { postPhotos } from './postPhotos';
import { makeTestCircleData, testBooks, testCircle } from './testCircleSeed';
import { otherBookPosts, otherBookReplies } from './otherBooksSeed';
import { pastBooks, pastCircle, pastPosts, pastReplies } from './pastCircleSeed';
import { alignSeedDates } from './seedDates';
import type { AppData, Book, Circle, Member, MemberId, Post, Reply } from './types';
import { demoPeople } from './demoPeople';

/**
 * 시연용 예시 데이터. 앱을 처음 열거나 "예시 데이터로 초기화"를 누르면 이 상태로 돌아간다.
 * Figma 게시판 플로우 1·2의 문구를 그대로 사용했다.
 */

export const DATA_VERSION = 19;

export const members: Member[] = [
  { id: 'yewon', name: '예원', color: '#35438B', isAdmin: true },
  { id: 'jisu', name: '지수', color: '#BE4B4D' },
  { id: 'hwayeon', name: '화연', color: '#3F3A33' },
  { id: 'minji', name: '민지', color: '#4D7F51' },
  // 서클에 아직 속하지 않은 예시 계정 (5~6명 서클 만들기 시연용)
  { id: 'seoyeon', name: '서연', color: '#C35E32' },
  { id: 'doyun', name: '도윤', color: '#8E44A0' },
  // 아이디 검색으로 초대해 볼 수 있는 시연 계정 (알파벳마다 3개)
  ...demoPeople,
];

export const memberById = (id: MemberId) => members.find((m) => m.id === id)!;

// 책의 총 쪽수는 앱이 모르는 값이라 저장하지 않는다.
// holders: 1차 → 4차 순서. 책은 매 차수 시계방향(위 → 오른쪽 → 아래 → 왼쪽)으로 다음 멤버에게 넘어간다.
export const books: Book[] = [
  { id: 'honmono', title: '혼모노', author: '성해나', cover: 'honmono', holders: ['yewon', 'jisu', 'hwayeon', 'minji'] },
  {
    id: 'pyeonuijeom',
    title: '불편한 편의점',
    author: '김호연',
    cover: 'pyeonuijeom',
    holders: ['jisu', 'hwayeon', 'minji', 'yewon'],
  },
  { id: '7nyeon', title: '7년의 밤', author: '정유정', cover: '7nyeon', holders: ['hwayeon', 'minji', 'yewon', 'jisu'] },
  { id: 'geupryu', title: '급류', author: '정대건', cover: 'geupryu', holders: ['minji', 'yewon', 'jisu', 'hwayeon'] },
  // 리포트 플로우 시연용 더미 서클의 책 (testCircleSeed.ts)
  ...testBooks,
  // 완료된 교환독서 예시 서클의 책 (pastCircleSeed.ts)
  ...pastBooks,
];

export const bookById = (id: string) => books.find((b) => b.id === id);

export const circles: Circle[] = [
  {
    id: 'maeumbap',
    name: '마음밥',
    // 6월에 시작해 지금 3차 (예시 댓글 날짜와 맞춤)
    date: '2026.06.01',
    round: 3,
    memberIds: ['yewon', 'jisu', 'hwayeon', 'minji'],
    bookIds: ['honmono', 'pyeonuijeom', '7nyeon', 'geupryu'],
  },
  testCircle,
  pastCircle,
];

/** 마지막 교환 차수 = 멤버(책) 수 */
export const lastRound = (circle: Circle) => circle.memberIds.length;

/** 이번 차수에 이 멤버가 들고 있는 책 */
export const bookHeldBy = (circle: Circle, memberId: MemberId) =>
  books.find((b) => circle.bookIds.includes(b.id) && b.holders[circle.round - 1] === memberId);

/** 자기 차례에 이미 읽었거나 지금 읽고 있는 책인지 */
export const hasRead = (circle: Circle, book: Book, memberId: MemberId) => book.holders.slice(0, circle.round).includes(memberId);

export const circleOfBook = (bookId: string) => circles.find((c) => c.bookIds.includes(bookId));

const posts: Post[] = [
  // ── 혼모노 p.120 (Figma 1:2188 화면 그대로) ──
  {
    id: 'p-yewon-comment',
    bookId: 'honmono',
    page: 120,
    type: 'comment',
    authorId: 'yewon',
    emotion: 'angry',
    title: '악플 뭐야ㅋㅋ',
    body: '악플 우수수 달린거 진짜 웃기다 ㅜㅜ',
    image: { kind: 'asset', key: 'honmono-p120-a' },
    sticker: { x: 0.8, y: 0.4, rotate: 18.8 },
    createdAt: '2026.09.01',
  },
  {
    id: 'p-jisu-comment',
    bookId: 'honmono',
    page: 120,
    type: 'comment',
    authorId: 'jisu',
    emotion: 'angry',
    title: '이 장면 너무 답답해',
    body: '왜 아무도 말리지 않는 거야… 읽다가 책 덮을 뻔했어',
    image: { kind: 'asset', key: 'honmono-p120-b' },
    sticker: { x: 0.19, y: 0.155, rotate: -15.3 },
    createdAt: '2026.09.03',
  },
  {
    id: 'p-hwayeon-comment',
    bookId: 'honmono',
    page: 120,
    type: 'comment',
    authorId: 'hwayeon',
    emotion: 'frustrated',
    title: '여기서 한숨 나옴',
    body: '어른들 대화가 진짜 숨 막힌다',
    image: { kind: 'asset', key: 'honmono-p120-c' },
    sticker: { x: 0.72, y: 0.33, rotate: -9 },
    createdAt: '2026.09.04',
  },
  {
    id: 'p-hwayeon-link',
    bookId: 'honmono',
    page: 120,
    type: 'link',
    authorId: 'hwayeon',
    title: '영제에게 이 노래를 바칩니다',
    body: '제발 나 진심이야',
    image: { kind: 'asset', key: 'honmono-p120-c' },
    link: { url: 'https://youtu.be/NbKH4iZqq1Y?si=jl7MK83tPf-HYnQ2', title: '에일리(Ailee) - 손대지마' },
    sticker: { x: 0.33, y: 0.51, rotate: 9 },
    createdAt: '2026.09.01',
  },
  {
    id: 'p-yewon-vote',
    bookId: 'honmono',
    page: 120,
    type: 'vote',
    authorId: 'yewon',
    title: '빨리 투표해봐',
    body: '난 솔직히 딸이 잘못한 듯;',
    image: { kind: 'asset', key: 'honmono-p120-a' },
    options: [
      { id: 'o1', label: '엄마가 잘못했다', voterIds: ['jisu', 'hwayeon'] },
      { id: 'o2', label: '딸이 잘못했다', voterIds: ['yewon'] },
    ],
    sticker: { x: 0.21, y: 0.79, rotate: -19.4 },
    createdAt: '2026.09.01',
  },
  {
    id: 'p-jisu-question',
    bookId: 'honmono',
    page: 120,
    type: 'question',
    authorId: 'jisu',
    title: '근데 서원이도 이상하지 않아?',
    body: '상황이 완전 막장인데 초등학생 애기가 어떻게 이렇게\n침착할 수가 있지? 처음엔 그냥 씩씩한가보다 싶었는데\n읽다보니까 얘도 정상은 아닌 것 같아 ㅋㅋ ㅜㅜ\n너희들은 읽으면서 아무 생각도 없었음? 내가 예민한가…',
    image: { kind: 'asset', key: 'honmono-p120-b' },
    sticker: { x: 0.76, y: 0.88, rotate: 10.6 },
    createdAt: '2026.09.01',
  },
  // ── 다른 페이지 예시 (슬라이더로 이동해서 확인) ──
  {
    id: 'p-yewon-85',
    bookId: 'honmono',
    page: 85,
    type: 'comment',
    authorId: 'yewon',
    emotion: 'angry',
    title: '참담하다',
    body: '아 진짜 이건 아니지!!!!!',
    image: { kind: 'asset', key: 'honmono-p85-yewon' },
    // 아카이빙 상세(1:8402)의 댓글 이미지 자리 — 지금은 예시 사진
    commentImage: { kind: 'asset', key: 'react-angry' },
    sticker: { x: 0.3, y: 0.3, rotate: -8 },
    createdAt: '2026.09.01',
  },
  {
    id: 'p-hwayeon-200',
    bookId: 'honmono',
    page: 200,
    type: 'comment',
    authorId: 'hwayeon',
    emotion: 'sad',
    title: '여기서 울었어',
    body: '마지막 문장 읽고 한참 멍하니 있었다',
    image: { kind: 'asset', key: 'honmono-p200-hwayeon' },
    sticker: { x: 0.45, y: 0.45, rotate: -6 },
    createdAt: '2026.09.10',
  },
];

const r = (postId: string, i: number, authorId: MemberId, text: string, createdAt = '2026.09.02'): Reply => ({
  id: `${postId}-r${i}`,
  postId,
  authorId,
  text,
  createdAt,
});

const replies: Reply[] = [
  r('p-yewon-comment', 1, 'jisu', '다시 봐도 달릴 만했다 이건'),
  r('p-yewon-comment', 2, 'hwayeon', '이거 읽으면서 너무 화가 났어요ㅜㅜ'),
  r('p-yewon-comment', 3, 'jisu', '이 부분 민지가 봐도 진짜 분노할 듯ㅋㅋ'),
  r('p-yewon-comment', 4, 'hwayeon', '인정ㅋㅋ 민지야 지금쯤 보고 있니..?? 너의 의견 알려줘'),
  r('p-jisu-question', 1, 'hwayeon', '그래?? 난 잘 모르겠어… 요즘 초등학생들 다 성숙하지 않아?'),
  r('p-jisu-question', 2, 'jisu', '아니 아빠가 맞았잖아요;; 난 솔직히 서원이도 불안해\n삐뚤어지면 큰일 날 것 같고 막 그래'),
  r('p-jisu-question', 3, 'hwayeon', '음 듣고 보니 그럴 수도… 애바애인걸로!'),
  r('p-yewon-vote', 1, 'hwayeon', '이걸 어떻게 딸한테 투표하지'),
  r('p-yewon-vote', 2, 'jisu', '나도 한 엄미새 하는데 이건 엄마가 잘못했지'),
  r('p-yewon-vote', 3, 'hwayeon', '그래도 딸도 잘못이 아예 없진 않아 ㅜㅜ'),
  r('p-hwayeon-link', 1, 'jisu', '아 노래 너무 찰떡이다ㅋㅋㅋ'),
  r('p-hwayeon-link', 2, 'hwayeon', '그치?? 이 장면 읽을 때마다 이 노래 생각나'),
  r('p-yewon-85', 1, 'jisu', '이미지 선정 기가 막힌다 ㅋㅋ'),
  r('p-yewon-85', 2, 'hwayeon', '나도 여기서 책 덮었어'),
];

export function createSeedData(): AppData {
  const test = makeTestCircleData([...posts, ...archivePosts], [...replies, ...archiveReplies]);
  const allPosts = [...posts, ...archivePosts, ...otherBookPosts, ...moreBookPosts, ...test.posts, ...pastPosts];
  const outPosts = allPosts.map((p) => ({
    ...p,
    options: p.options?.map((o) => ({ ...o, voterIds: [...o.voterIds] })),
    // 책 속 문장 사진은 모든 게시물에 필수: 사진이 없던 예시 글에는 그 글에 맞춰 만든 사진을 붙인다
    image: p.image ?? (postPhotos[p.id] ? { kind: 'asset' as const, key: p.id } : undefined),
  }));
  const outReplies = [
    ...replies,
    ...archiveReplies,
    ...otherBookReplies,
    ...moreBookReplies,
    ...test.replies,
    ...pastReplies,
  ].map((r) => ({ ...r }));
  // 댓글·답글 날짜를 서클 회차 기간에 맞춘다 (읽기 전 책에 쓴 글, 댓글보다 앞선 답글 같은 모순 방지)
  alignSeedDates(outPosts, outReplies, books, circles);
  return {
    version: DATA_VERSION,
    currentUserId: null,
    posts: outPosts,
    replies: outReplies,
    pageByBook: {},
    roundByCircle: {},
  };
}
