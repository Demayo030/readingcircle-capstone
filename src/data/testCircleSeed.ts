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

const toReplies = (list: [string, MemberId, string][]): Reply[] =>
  list.map(([postId, authorId, text], i) => ({
    id: `${postId}-r${i}`,
    postId,
    authorId,
    text,
    createdAt: '2026.10.20',
  }));

/** 추가 예시 글: 책마다 댓글·질문·투표·링크를 고루 (사진은 postPhotos의 같은 id) */
const MORE: Omit<Post, 'sticker' | 'createdAt'>[] = [
  {
    id: 'd-doyun-summer-30',
    bookId: 't-summer',
    page: 30,
    type: 'comment',
    authorId: 'doyun',
    emotion: 'fun',
    title: '자전거 장면 귀여움',
    body: '둘이 자전거 타고 우체국 가는 장면 너무 귀엽다ㅋㅋ 여름방학 생각나',
  },
  {
    id: 'd-yewon-summer-57',
    bookId: 't-summer',
    page: 57,
    type: 'vote',
    authorId: 'yewon',
    title: '나라면 편지 열어 본다 vs 안 본다',
    body: '십오 년 만에 온 편지, 너희라면 바로 열어 볼 거야?',
    options: [
      { id: 'o1', label: '바로 열어 본다', voterIds: ['doyun'] },
      { id: 'o2', label: '마음의 준비가 필요해', voterIds: ['yewon', 'seoyeon'] },
    ],
  },
  {
    id: 'd-seoyeon-summer-73',
    bookId: 't-summer',
    page: 73,
    type: 'link',
    authorId: 'seoyeon',
    title: '이 장면 BGM',
    body: '편지 다시 읽는 장면에서 이런 노래 들으면 딱일 듯',
    link: {
      url: 'https://www.youtube.com/results?search_query=%EC%97%AC%EB%A6%84+%EB%85%B8%EB%9E%98+%ED%94%8C%EB%A0%88%EC%9D%B4%EB%A6%AC%EC%8A%A4%ED%8A%B8',
      title: '여름 노래 플레이리스트',
    },
  },
  {
    id: 'd-doyun-summer-118',
    bookId: 't-summer',
    page: 118,
    type: 'comment',
    authorId: 'doyun',
    emotion: 'surprised',
    title: '반전 진짜 몰랐다',
    body: '편지 보낸 사람이 그 애가 아니었다니… 여기서 입 벌어짐',
  },
  {
    id: 'd-yewon-summer-142',
    bookId: 't-summer',
    page: 142,
    type: 'question',
    authorId: 'yewon',
    title: '마지막 답장 뭐라고 썼을까?',
    body: '결말에 쓴 답장 내용이 안 나와서 너무 궁금해. 다들 상상해 봐!',
  },
  {
    id: 'd-yewon-laundry-25',
    bookId: 't-laundry',
    page: 25,
    type: 'comment',
    authorId: 'yewon',
    emotion: 'sad',
    title: '젖은 손수건 손님',
    body: '첫 손님 이야기부터 마음이 아팠어. 손수건 하나에 담긴 사연이 너무 슬퍼',
  },
  {
    id: 'd-doyun-laundry-52',
    bookId: 't-laundry',
    page: 52,
    type: 'vote',
    authorId: 'doyun',
    title: '세탁소 주인 정체 투표',
    body: '주인 정체 다들 어떻게 생각해? 중간 점검 투표!',
    options: [
      { id: 'o1', label: '달에서 온 사람', voterIds: ['doyun', 'seoyeon'] },
      { id: 'o2', label: '예전 손님 중 한 명', voterIds: ['yewon'] },
    ],
  },
  {
    id: 'd-seoyeon-laundry-88',
    bookId: 't-laundry',
    page: 88,
    type: 'question',
    authorId: 'seoyeon',
    title: '왜 하필 자정일까?',
    body: '세탁소가 자정에만 여는 이유가 따로 있을까? 단서 찾은 사람?',
  },
  {
    id: 'd-yewon-laundry-104',
    bookId: 't-laundry',
    page: 104,
    type: 'link',
    authorId: 'yewon',
    title: '세탁소 ASMR 찾아옴',
    body: '이 책 읽을 때 틀어 놓으면 몰입감 최고야',
    link: {
      url: 'https://www.youtube.com/results?search_query=%EC%84%B8%ED%83%81%EA%B8%B0+%EB%B9%97%EC%86%8C%EB%A6%AC+ASMR',
      title: '세탁기 빗소리 ASMR',
    },
  },
  {
    id: 'd-seoyeon-laundry-171',
    bookId: 't-laundry',
    page: 171,
    type: 'comment',
    authorId: 'seoyeon',
    emotion: 'surprised',
    title: '마지막 손님 소름',
    body: '마지막 손님이 누군지 알고 소름 돋았어. 앞에 복선 다 있었네',
  },
  {
    id: 'd-seoyeon-greenhouse-12',
    bookId: 't-greenhouse',
    page: 12,
    type: 'comment',
    authorId: 'seoyeon',
    emotion: 'fun',
    title: '작가님 문장 너무 좋다',
    body: '에세이인데 문장이 시 같아. 한 줄 한 줄 밑줄 긋느라 진도가 안 나가ㅋㅋ',
  },
  {
    id: 'd-yewon-greenhouse-38',
    bookId: 't-greenhouse',
    page: 38,
    type: 'link',
    authorId: 'yewon',
    title: '근처 식물원 정보',
    body: '읽다가 가고 싶어져서 찾아봤어! 다음 모임 때 같이 가자',
    link: { url: 'https://www.google.com/maps/search/%EC%8B%9D%EB%AC%BC%EC%9B%90', title: '내 주변 식물원 찾기' },
  },
  {
    id: 'd-doyun-greenhouse-74',
    bookId: 't-greenhouse',
    page: 74,
    type: 'question',
    authorId: 'doyun',
    title: '너희 반려식물 있어?',
    body: '이 장 읽고 다들 키우는 식물 있나 궁금해졌어. 나는 이번에 처음 들였어!',
  },
  {
    id: 'd-seoyeon-greenhouse-97',
    bookId: 't-greenhouse',
    page: 97,
    type: 'vote',
    authorId: 'seoyeon',
    title: '산책 취향 투표',
    body: '아침 산책파 vs 저녁 산책파, 너희는?',
    options: [
      { id: 'o1', label: '아침 산책파', voterIds: ['seoyeon'] },
      { id: 'o2', label: '저녁 산책파', voterIds: ['yewon', 'doyun'] },
    ],
  },
  {
    id: 'd-doyun-greenhouse-115',
    bookId: 't-greenhouse',
    page: 115,
    type: 'comment',
    authorId: 'doyun',
    emotion: 'sad',
    title: '비 오는 날 온실',
    body: '비 오는 날 유리 지붕 장면 너무 쓸쓸하고 좋았어. 괜히 마음이 차분해짐',
  },
];

const morePosts: Post[] = MORE.map((p, i) => ({
  ...p,
  sticker: { x: 0.22 + ((i * 7) % 5) * 0.14, y: 0.25 + ((i * 3) % 4) * 0.15, rotate: [-12, 8, -4, 14, -9][i % 5] },
  createdAt: `2026.09.${String(3 + i).padStart(2, '0')}`,
}));

const MORE_REPLIES: [string, MemberId, string][] = [
  ['d-doyun-summer-30', 'yewon', '나도 이 장면 제일 좋아!'],
  ['d-yewon-summer-57', 'doyun', '나는 궁금해서 못 참아ㅋㅋ'],
  ['d-yewon-summer-57', 'seoyeon', '난 며칠은 못 열 것 같아…'],
  ['d-seoyeon-summer-73', 'yewon', '노래 틀고 다시 읽어 봐야겠다'],
  ['d-doyun-summer-118', 'seoyeon', '나도 진짜 몰랐어!! 다시 앞장 읽음'],
  ['d-doyun-summer-118', 'yewon', '맞춤법 실수가 복선이었네'],
  ['d-yewon-summer-142', 'seoyeon', '"나도 매일 우편함 열어 봤어" 이런 거 아닐까'],
  ['d-yewon-summer-142', 'doyun', '난 그냥 "보고 싶다" 한 줄일 듯'],
  ['d-yewon-laundry-25', 'doyun', '첫 손님부터 이러면 반칙이지ㅠ'],
  ['d-doyun-laundry-52', 'yewon', '난 예전 손님 쪽에 한 표!'],
  ['d-doyun-laundry-52', 'seoyeon', '달에서 왔다는 거 은근 말 된다니까'],
  ['d-seoyeon-laundry-88', 'doyun', '하루가 끝나고 다음 날이 오기 직전이라서?'],
  ['d-seoyeon-laundry-88', 'yewon', '오 그 해석 좋다'],
  ['d-yewon-laundry-104', 'seoyeon', '틀어 놓고 읽으니까 진짜 좋다'],
  ['d-seoyeon-laundry-171', 'doyun', '나 단추 장면에서 소리 지름'],
  ['d-seoyeon-laundry-171', 'yewon', '다시 처음부터 읽고 싶어졌어'],
  ['d-seoyeon-greenhouse-12', 'doyun', '나도 밑줄 너무 많이 그어서 책이 형광펜 범벅ㅋㅋ'],
  ['d-yewon-greenhouse-38', 'seoyeon', '좋아 다음 모임 장소 거기로!'],
  ['d-yewon-greenhouse-38', 'doyun', '나 지난번에 간 데다ㅋㅋ 같이 가자'],
  ['d-doyun-greenhouse-74', 'yewon', '나는 스투키 하나 키워! 이름은 뚝딱이'],
  ['d-doyun-greenhouse-74', 'seoyeon', '몬스테라 키우는데 이름은 아직 없어'],
  ['d-seoyeon-greenhouse-97', 'doyun', '저녁 노을 보면서 걷는 게 최고지'],
  ['d-doyun-greenhouse-115', 'seoyeon', '비 오는 날 다시 읽어 보고 싶어'],
];

/** 독서팟 예시 글·답글 (날짜는 seedDates가 회차 기간에 맞춰 다시 매긴다) */
export function makeTestCircleData(_posts?: Post[], _replies?: Reply[]) {
  return { posts: [...testPosts, ...morePosts], replies: toReplies([...REPLIES, ...MORE_REPLIES]) };
}
