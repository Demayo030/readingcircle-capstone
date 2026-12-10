import type { CircleReportState, MemberReport } from './reportStore';
import type { Book, Circle, MemberId, Post, Reply } from './types';

/**
 * 완료된 교환독서 예시 서클 '책갈피' (시연용).
 * 마음밥(진행 중)·독서팟(종료 대기)보다 먼저, 올해 봄에 끝난 교환독서라서
 * 홈 하단 '완료된 교환독서'에 봉투로 들어가 있고 리포트도 모두 도착한 상태.
 * 책 표지는 앱에서 직접 만든 이미지(아몬드·달러구트 꿈 백화점·휴남동 서점·작별인사).
 */
export const PAST_CIRCLE_ID = 'chaekgalpi';

const order: MemberId[] = ['yewon', 'jisu', 'hwayeon', 'minji'];
const rotate = (k: number) => [...order.slice(k), ...order.slice(0, k)];

export const pastBooks: Book[] = [
  { id: 'g-almond', title: '아몬드', author: '손원평', cover: 'almond', holders: rotate(0) },
  { id: 'g-dallergut', title: '달러구트 꿈 백화점', author: '이미예', cover: 'dallergut', holders: rotate(1) },
  { id: 'g-hyunam', title: '어서 오세요, 휴남동 서점입니다', author: '황보름', cover: 'hyunam', holders: rotate(2) },
  { id: 'g-farewell', title: '작별인사', author: '김영하', cover: 'farewell', holders: rotate(3) },
];

export const pastCircle: Circle = {
  id: PAST_CIRCLE_ID,
  name: '책갈피',
  date: '2026.03.02',
  period: '2026.03.02~2026.05.31',
  round: 4,
  readingDone: true,
  memberIds: order,
  bookIds: pastBooks.map((b) => b.id),
  coverArt: 'dots',
};

type Row = [string, number, MemberId, Post['type'], Post['emotion'] | undefined, string, string, string];
const rows: Row[] = [
  [
    'g-almond',
    18,
    'yewon',
    'comment',
    'sad',
    '감정을 모른다는 게 이런 거구나',
    '윤재가 엄마 얘기할 때 마음이 먹먹했어',
    '2026.03.08',
  ],
  ['g-almond', 96, 'jisu', 'comment', 'surprised', '곤이 등장 장면', '첫 만남부터 긴장감 장난 아님', '2026.04.03'],
  [
    'g-almond',
    201,
    'hwayeon',
    'question',
    undefined,
    '윤재가 변했다고 생각해?',
    '난 끝에서 조금은 달라졌다고 봤어',
    '2026.04.28',
  ],
  ['g-dallergut', 22, 'jisu', 'comment', 'fun', '꿈을 사고판다니', '설정부터 너무 귀엽다ㅋㅋ', '2026.03.10'],
  ['g-dallergut', 140, 'hwayeon', 'comment', 'fun', '나도 이 가게 단골 할래', '층마다 파는 꿈이 다른 거 최고', '2026.04.05'],
  ['g-dallergut', 233, 'minji', 'comment', 'sad', '돌아가신 할머니 꿈 에피소드', '여기서 울었다…', '2026.05.02'],
  ['g-hyunam', 45, 'hwayeon', 'comment', 'fun', '서점 주인 영주 언니 최고', '이런 동네 서점 하나 있었으면', '2026.03.12'],
  ['g-hyunam', 170, 'minji', 'question', undefined, '너희 최애 손님은?', '난 민준이 커피 내리는 장면이 좋더라', '2026.04.07'],
  ['g-hyunam', 300, 'yewon', 'comment', 'surprised', '마지막 장 분위기', '잔잔한데 끝까지 다 읽게 됨', '2026.05.05'],
  ['g-farewell', 12, 'minji', 'comment', 'surprised', '철이의 정체', '첫 장부터 반전이라니', '2026.03.15'],
  ['g-farewell', 150, 'yewon', 'comment', 'frustrated', '선이 너무 답답해', '왜 자꾸 혼자 결정하는 거야', '2026.04.10'],
  ['g-farewell', 270, 'jisu', 'comment', 'sad', '제목의 의미를 알았을 때', '마지막 장 읽고 한참 멍했어', '2026.05.08'],
];

export const pastPosts: Post[] = rows.map(([bookId, page, authorId, type, emotion, title, body, createdAt], i) => ({
  id: `g-post-${i + 1}`,
  bookId,
  page,
  type,
  authorId,
  ...(emotion ? { emotion } : {}),
  title,
  body,
  sticker: { x: 0.3 + (i % 3) * 0.2, y: 0.3 + (i % 2) * 0.3, rotate: i % 2 ? 9 : -9 },
  createdAt,
}));

export const pastReplies: Reply[] = (
  [
    ['g-post-1', 'jisu', '나도 그 장면에서 멈췄어'],
    ['g-post-1', 'minji', '엄마 얘기 나올 때마다 울컥'],
    ['g-post-3', 'yewon', '난 아주 조금은 변했다고 봐'],
    ['g-post-3', 'minji', '곤이 덕분이지'],
    ['g-post-5', 'yewon', '나도 단골 신청'],
    ['g-post-6', 'jisu', '여기 진짜 눈물 버튼'],
    ['g-post-6', 'hwayeon', '나도 울었어ㅠㅠ'],
    ['g-post-8', 'jisu', '난 정서!'],
    ['g-post-11', 'hwayeon', '맞아 답답했어'],
    ['g-post-12', 'yewon', '여운 오래 남는다'],
  ] as [string, MemberId, string][]
).map(([postId, authorId, text], i) => ({ id: `${postId}-r${i}`, postId, authorId, text, createdAt: '2026.05.20' }));

type Sample = Omit<MemberReport, 'submittedAt'>;
const reviews = (a: number, d: number, h: number, f: number, texts: [string, string, string, string]) => ({
  'g-almond': { rating: a, text: texts[0] },
  'g-dallergut': { rating: d, text: texts[1] },
  'g-hyunam': { rating: h, text: texts[2] },
  'g-farewell': { rating: f, text: texts[3] },
});
const samples: Record<string, Sample> = {
  yewon: {
    bestBookId: 'g-almond',
    worstBookId: 'g-dallergut',
    reviews: reviews(5, 3.5, 4, 4.5, [
      '감정을 배우는 이야기라 오래 남았다.',
      '가볍게 읽기 좋았지만 조금 단조로웠다.',
      '읽는 내내 마음이 편안했다.',
      '마지막 장이 계속 생각난다.',
    ]),
    bestReader: { memberId: 'minji', postId: 'g-post-6', rating: 5, comment: '민지 글 보고 같이 울었어' },
  },
  jisu: {
    bestBookId: 'g-farewell',
    worstBookId: 'g-hyunam',
    reviews: reviews(4, 4, 3, 5, [
      '곤이가 최고의 캐릭터.',
      '꿈 백화점 가고 싶다.',
      '잔잔해서 조금 졸렸다.',
      '올해 읽은 책 중 최고.',
    ]),
    bestReader: { memberId: 'yewon', postId: 'g-post-1', rating: 4.5, comment: '첫 글부터 분위기 잡아줌' },
  },
  hwayeon: {
    bestBookId: 'g-hyunam',
    worstBookId: 'g-farewell',
    reviews: reviews(4.5, 4.5, 5, 3.5, [
      '짧은데 여운이 길다.',
      '설정이 너무 귀여웠다.',
      '이런 서점에서 일하고 싶다.',
      '조금 어려웠지만 생각할 거리가 많았다.',
    ]),
    bestReader: { memberId: 'jisu', postId: 'g-post-4', rating: 4.5, comment: '지수 댓글이 늘 웃겼어' },
  },
  minji: {
    bestBookId: 'g-dallergut',
    worstBookId: 'g-almond',
    reviews: reviews(3.5, 5, 4, 4, [
      '내용이 무거워서 천천히 읽었다.',
      '나도 꿈 하나 사고 싶다.',
      '커피 냄새 나는 책.',
      '질문을 많이 던지는 소설.',
    ]),
    bestReader: { memberId: 'hwayeon', postId: 'g-post-5', rating: 5, comment: '화연이 덕분에 더 재밌게 읽었어' },
  },
};

/** 이미 네 명 모두 리포트를 내고 확인까지 한 상태 */
export const pastReports: Record<string, CircleReportState> = {
  [PAST_CIRCLE_ID]: {
    endedAt: '2026.05.31',
    byMember: Object.fromEntries(order.map((id) => [id, { ...samples[id], submittedAt: '2026.06.02' }])),
    seen: [...order],
  },
};
