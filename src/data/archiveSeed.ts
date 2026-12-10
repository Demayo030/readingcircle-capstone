import type { MemberId, PhotoKey, Post, Reply } from './types';

/**
 * 아카이빙(게시판 플로우 3) 시연용 예시 댓글.
 * Figma 1:7987(필터) · 1:8125(필터_댓글_화나요) 목록의 제목·쪽수를 옮겼다.
 * 현재 교환 3차라 혼모노를 읽은 예원·지수·화연만 작성자로 두었다(Figma의 민지 글은 화연·지수 글로 바꿈).
 * seed.ts의 posts / replies 뒤에 이어 붙는다.
 */

const photo = (key: PhotoKey) => ({ kind: 'asset' as const, key });

export const archivePosts: Post[] = [
  {
    id: 'a-yewon-3',
    bookId: 'honmono',
    page: 3,
    type: 'comment',
    authorId: 'yewon',
    emotion: 'surprised',
    title: '첫 장면부터 당황스럽다 정말',
    body: '시작하자마자 이런 분위기라고? 첫 장부터 숨 참고 읽었어',
    image: photo('honmono-p3-yewon'),
    sticker: { x: 0.7, y: 0.3, rotate: 12 },
    createdAt: '2026.08.18',
  },
  {
    id: 'a-hwayeon-3',
    bookId: 'honmono',
    page: 3,
    type: 'comment',
    authorId: 'hwayeon',
    emotion: 'surprised',
    title: '제가 남길 의견은 이것 뿐입니다',
    body: '이 표정이 딱 지금 내 표정',
    image: photo('honmono-p3-hwayeon'),
    commentImage: photo('react-surprised'),
    sticker: { x: 0.3, y: 0.62, rotate: -10 },
    createdAt: '2026.08.20',
  },
  {
    id: 'a-jisu-10',
    bookId: 'honmono',
    page: 10,
    type: 'question',
    authorId: 'jisu',
    title: '여기서 너희라면 어떻게 할거같아??',
    body: '나는 바로 자리 박차고 나갔을 것 같은데… 다들 참을 수 있어?',
    image: photo('honmono-p10-jisu'),
    sticker: { x: 0.65, y: 0.45, rotate: 8 },
    createdAt: '2026.08.25',
  },
  {
    id: 'a-hwayeon-17',
    bookId: 'honmono',
    page: 17,
    type: 'vote',
    authorId: 'hwayeon',
    title: '주인공 편 들기 가능? 난 불가능이야~~',
    body: '솔직하게 투표해줘',
    image: photo('honmono-p17-hwayeon'),
    options: [
      { id: 'o1', label: '가능', voterIds: ['yewon'] },
      { id: 'o2', label: '불가능', voterIds: ['hwayeon', 'jisu'] },
    ],
    sticker: { x: 0.25, y: 0.35, rotate: -14 },
    createdAt: '2026.08.26',
  },
  {
    id: 'a-jisu-32',
    bookId: 'honmono',
    page: 32,
    type: 'comment',
    authorId: 'jisu',
    emotion: 'sad',
    title: '장문주의) 이거 보니까 옛날 일 떠올라',
    body: '어릴 때 비슷한 일이 있었는데, 그때는 그냥 넘어갔던 게\n지금 읽으니까 괜히 마음이 무거워진다. 다들 이런 기억 하나쯤 있지?',
    image: photo('honmono-p32-jisu'),
    sticker: { x: 0.75, y: 0.7, rotate: 15 },
    createdAt: '2026.09.02',
  },
  {
    id: 'a-yewon-44',
    bookId: 'honmono',
    page: 44,
    type: 'link',
    authorId: 'yewon',
    title: '작가 인터뷰 찾아봤어',
    body: '이 장면 쓸 때 이야기가 나와서 공유해',
    image: photo('honmono-p44-yewon'),
    link: { url: 'https://www.youtube.com/results?search_query=성해나+혼모노+인터뷰', title: '성해나 「혼모노」 인터뷰' },
    sticker: { x: 0.35, y: 0.5, rotate: 6 },
    createdAt: '2026.08.27',
  },
  // ── 화나요 모아보기 (1:8125) ──
  {
    id: 'a-hwayeon-36',
    bookId: 'honmono',
    page: 36,
    type: 'comment',
    authorId: 'hwayeon',
    emotion: 'angry',
    title: '너무 화나서 볼펜 부쉈어 지금',
    body: '밑줄 긋다가 힘 조절 실패함',
    image: photo('honmono-p36-hwayeon'),
    commentImage: photo('pen-broken'),
    sticker: { x: 0.68, y: 0.28, rotate: -12 },
    createdAt: '2026.08.21',
  },
  {
    id: 'a-jisu-40',
    bookId: 'honmono',
    page: 40,
    type: 'comment',
    authorId: 'jisu',
    emotion: 'angry',
    title: '이건아니지이건아니지이건아니지이건아니지',
    body: '말이 안 나온다 진짜',
    image: photo('honmono-p40-jisu'),
    sticker: { x: 0.3, y: 0.4, rotate: 10 },
    createdAt: '2026.08.29',
  },
  {
    id: 'a-hwayeon-61',
    bookId: 'honmono',
    page: 61,
    type: 'comment',
    authorId: 'hwayeon',
    emotion: 'angry',
    title: '와 근데 나 얘랑 똑같은 유형 현실에서 봤어',
    body: '말투까지 똑같아서 소름 돋음',
    image: photo('honmono-p61-hwayeon'),
    sticker: { x: 0.72, y: 0.6, rotate: 14 },
    createdAt: '2026.09.05',
  },
  {
    id: 'a-jisu-92',
    bookId: 'honmono',
    page: 92,
    type: 'comment',
    authorId: 'jisu',
    emotion: 'angry',
    title: '주인공 이름으로 3행시 해볼게',
    body: '화가 나서 3행시라도 해야겠다',
    image: photo('honmono-p92-jisu'),
    sticker: { x: 0.4, y: 0.72, rotate: -8 },
    createdAt: '2026.09.06',
  },
];

const r = (postId: string, i: number, authorId: MemberId, text: string, createdAt = '2026.09.07'): Reply => ({
  id: `${postId}-r${i}`,
  postId,
  authorId,
  text,
  createdAt,
});

const thread = (postId: string, lines: [MemberId, string][]) => lines.map(([who, text], i) => r(postId, i + 1, who, text));

export const archiveReplies: Reply[] = [
  ...thread('a-yewon-3', [
    ['jisu', '나도 첫 장에서 멈칫했어'],
    ['hwayeon', '이게 시작이라니…'],
    ['jisu', '뒤로 갈수록 더해 ㅋㅋ'],
  ]),
  ...thread('a-hwayeon-3', [
    ['jisu', '이 짤 어디서 구했어'],
    ['hwayeon', '내 사진첩 비밀임'],
    ['jisu', '짤 부자 인정'],
  ]),
  ...thread('a-jisu-10', [
    ['hwayeon', '난 그 자리에선 아무 말도 못 할 듯'],
    ['jisu', '다들 생각보다 참을성 있네'],
    ['hwayeon', '현실이면 다르지 않을까? 막상 닥치면 몰라'],
    ['jisu', '그래도 난 나간다'],
    ['hwayeon', 'ㅋㅋㅋ 지수답다'],
  ]),
  ...thread('a-hwayeon-17', [
    ['jisu', '나는 그래도 이해는 가'],
    ['hwayeon', '이해랑 편드는 건 다르지'],
    ['jisu', '그건 그래'],
  ]),
  ...thread('a-jisu-32', [
    ['hwayeon', '장문 잘 읽었어… 토닥토닥 나도 비슷한 기억 있어'],
    ['jisu', '이 책이 자꾸 옛날 생각나게 해'],
    ['hwayeon', '다음에 만나서 얘기하자'],
  ]),
  ...thread('a-yewon-44', [
    ['jisu', '오 이런 게 있었구나'],
    ['hwayeon', '보고 나니까 다시 읽고 싶어짐'],
  ]),
  ...thread('a-hwayeon-36', [
    ['jisu', '볼펜은 무슨 죄야ㅋㅋ'],
    ['hwayeon', '이 장면은 진짜 못 참지'],
    ['jisu', '인정… 나도 여기서 화났어. 볼펜 하나 사줄게'],
  ]),
  ...thread('a-jisu-40', [
    ['hwayeon', '몇 번을 말하는 거야ㅋㅋ 근데 진짜 아니긴 해'],
    ['jisu', '이건아니지(5번째)'],
  ]),
  ...thread('a-hwayeon-61', [
    ['jisu', '헉 누군데… 나도 한 명 떠오른다'],
    ['hwayeon', '다들 하나씩 있구나'],
    ['jisu', '현실 고증 무엇. 그래서 더 화나'],
    ['hwayeon', '작가님 어디서 보셨나봐'],
  ]),
  ...thread('a-jisu-92', [
    ['hwayeon', '기대된다 빨리 해봐'],
    ['jisu', '답글로 한 줄씩 올릴게'],
    ['jisu', '첫째 줄: 참는 데도'],
    ['jisu', '둘째 줄: 한계가'],
    ['jisu', '셋째 줄: 있다'],
    ['hwayeon', '아 이게 뭐야ㅋㅋㅋㅋ 3행시 맞아…?'],
    ['jisu', '화나서 그래'],
  ]),
];
