import type { Book, Circle, MemberId, Post, Reply } from './types';

/**
 * 리포트 플로우 시연용 더미 서클 '독서팟'.
 * - 멤버 3명(예원·서연·도윤) · 책 3권. 예원만 마음밥과 겹치고, 책도 마음밥과 다른 가상의 책이다 (표지도 직접 만듦)
 * - 교환 3차까지 끝났고 마지막 교환일(2026.10.29)도 지나, 관리자(예원)가 '교환독서 종료하기'를 누를 수 있는 상태
 */

export const TEST_CIRCLE_ID = 'archiving-test';

export const testBooks: Book[] = [
  { id: 't-summer', title: '여름 우편함', author: '한지윤', cover: 'summer', holders: ['yewon', 'seoyeon', 'doyun'] },
  { id: 't-laundry', title: '달빛 세탁소의 밤', author: '이도하', cover: 'laundry', holders: ['seoyeon', 'doyun', 'yewon'] },
  { id: 't-greenhouse', title: '유리온실 산책법', author: '윤서아', cover: 'greenhouse', holders: ['doyun', 'yewon', 'seoyeon'] },
];

export const testCircle: Circle = {
  id: TEST_CIRCLE_ID,
  name: '독서팟',
  date: '2026.08.01',
  period: '2026.08.01~2026.10.29',
  round: 3,
  readingDone: true,
  coverArt: 'cake',
  memberIds: ['yewon', 'seoyeon', 'doyun'],
  bookIds: testBooks.map((b) => b.id),
};

/** 책마다 멤버들이 남긴 예시 글 (사진은 postPhotos의 같은 id) — [책, 페이지, 작성자, 종류, 감정, 제목, 본문, id] */
const POSTS: [string, number, MemberId, Post['type'], Post['emotion'] | undefined, string, string, string][] = [
  [
    't-summer',
    12,
    'yewon',
    'comment',
    'sad',
    '편지 첫 줄부터 울컥',
    '열두 살 여름에 쓴 편지가 이제야 도착하다니… 첫 장부터 마음이 몽글해졌어',
    'd-yewon-summer-12',
  ],
  [
    't-summer',
    48,
    'seoyeon',
    'question',
    undefined,
    '답장 안 한 이유 뭘까?',
    '주인공이 그때 왜 답장을 안 했는지 계속 궁금해. 다들 어떻게 생각해?',
    'd-seoyeon-summer-48',
  ],
  [
    't-summer',
    95,
    'doyun',
    'comment',
    'fun',
    '동네 우체부 아저씨 최고',
    '우체부 아저씨 대사 하나하나가 너무 웃겨ㅋㅋ 조연인데 존재감 미쳤다',
    'd-doyun-summer-95',
  ],
  [
    't-laundry',
    7,
    'seoyeon',
    'comment',
    'surprised',
    '세탁소가 밤에만 열린다니',
    '설정부터 너무 신기해. 밤 열두 시에만 문 여는 세탁소라니 바로 빠져들었어',
    'd-seoyeon-laundry-7',
  ],
  [
    't-laundry',
    63,
    'yewon',
    'question',
    undefined,
    '너희는 뭘 빨고 싶어?',
    '나라면 작년 겨울 기억을 맡기고 싶을 것 같아. 너희는 이 세탁소에 뭘 맡길 거야?',
    'd-yewon-laundry-63',
  ],
  [
    't-laundry',
    140,
    'doyun',
    'comment',
    'frustrated',
    '주인 정체 언제 알려줘',
    '백 페이지가 넘었는데 아직도 주인이 누군지 안 나와… 궁금해서 잠이 안 온다',
    'd-doyun-laundry-140',
  ],
  [
    't-greenhouse',
    20,
    'doyun',
    'comment',
    'fun',
    '식물 이름 외우는 중',
    '이 책 읽고 집 근처 식물원 갔다 옴ㅋㅋ 몬스테라 이름 드디어 외웠어',
    'd-doyun-greenhouse-20',
  ],
  [
    't-greenhouse',
    66,
    'seoyeon',
    'comment',
    'sad',
    '할머니 화분 장면',
    '할머니가 남긴 화분 이야기에서 눈물 났어. 작은 화분 하나가 이렇게 큰 위로가 되다니',
    'd-seoyeon-greenhouse-66',
  ],
  [
    't-greenhouse',
    131,
    'yewon',
    'comment',
    'surprised',
    '산책법이 이런 뜻이었어',
    '제목이 왜 산책법인지 여기서 알았어! 마지막 장 읽고 소름 돋았다',
    'd-yewon-greenhouse-131',
  ],
];

const testPosts: Post[] = POSTS.map(([bookId, page, authorId, type, emotion, title, body, id], i) => ({
  id,
  bookId,
  page,
  type,
  authorId,
  ...(emotion ? { emotion } : {}),
  title,
  body,
  sticker: { x: 0.3 + (i % 3) * 0.2, y: 0.3 + (i % 2) * 0.3, rotate: i % 2 ? 10 : -10 },
  createdAt: `2026.08.${String(5 + i * 2).padStart(2, '0')}`,
}));

const REPLIES: [string, MemberId, string][] = [
  ['d-yewon-summer-12', 'seoyeon', '나도 첫 장에서 바로 울컥했어'],
  ['d-yewon-summer-12', 'doyun', '날짜 보고 소름 돋았다ㅠ'],
  ['d-seoyeon-summer-48', 'yewon', '답장하면 진짜로 끝날까 봐 무서웠던 것 같아'],
  ['d-seoyeon-summer-48', 'doyun', '나는 그냥 타이밍 놓친 거라고 봤어'],
  ['d-seoyeon-summer-48', 'seoyeon', '둘 다 맞는 말 같다… 뒤에 나오는 장면 보면 더 그래'],
  ['d-doyun-summer-95', 'yewon', '휘파람 부는 장면 상상돼ㅋㅋ'],
  ['d-seoyeon-laundry-7', 'doyun', '첫 장부터 분위기 장난 아니었어'],
  ['d-seoyeon-laundry-7', 'yewon', '자정 설정 너무 좋다'],
  ['d-yewon-laundry-63', 'seoyeon', '나는 시험 망친 날 기억!'],
  ['d-yewon-laundry-63', 'doyun', '난 고백 실패한 날ㅋㅋ'],
  ['d-yewon-laundry-63', 'yewon', '다들 너무 현실적이다ㅋㅋ'],
  ['d-doyun-laundry-140', 'seoyeon', '조금만 더 가면 나와! 스포 안 할게'],
  ['d-doyun-greenhouse-20', 'yewon', '나도 다음에 같이 가자'],
  ['d-seoyeon-greenhouse-66', 'doyun', '이 장면 나도 오래 붙잡고 있었어'],
  ['d-seoyeon-greenhouse-66', 'yewon', '네 번째 잎 문장 너무 좋아'],
  ['d-yewon-greenhouse-131', 'seoyeon', '나도 마지막 장에서 제목 다시 봤어'],
  ['d-yewon-greenhouse-131', 'doyun', '완전 인정. 여운 길다'],
];

const testReplies: Reply[] = REPLIES.map(([postId, authorId, text], i) => ({
  id: `${postId}-r${i}`,
  postId,
  authorId,
  text,
  createdAt: '2026.10.20',
}));

/** 독서팟 예시 글·답글 (날짜는 seedDates가 회차 기간에 맞춰 다시 매긴다) */
export function makeTestCircleData(_posts?: Post[], _replies?: Reply[]) {
  return { posts: testPosts, replies: testReplies };
}
