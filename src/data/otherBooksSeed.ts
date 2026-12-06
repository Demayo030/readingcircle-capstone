import type { Emotion, MemberId, Post, Reply, StickerPlacement } from './types';

/**
 * 혼모노 외 마음밥 서클 책(불편한 편의점·7년의 밤·급류)의 예시 댓글.
 * 교환 3차 기준으로 그 책을 이미 읽은 멤버만 작성자로 둔다.
 *  - 불편한 편의점: 지수 → 화연 → 민지
 *  - 7년의 밤: 화연 → 민지 → 예원
 *  - 급류: 민지 → 예원 → 지수
 * 책 속 사진은 혼모노 것뿐이라 이미지 없이 둔다.
 */

type Base = {
  id: string;
  bookId: string;
  page: number;
  authorId: MemberId;
  title: string;
  body: string;
  sticker: StickerPlacement;
  createdAt: string;
};

const comment = (b: Base, emotion: Emotion): Post => ({ ...b, type: 'comment', emotion });
const question = (b: Base): Post => ({ ...b, type: 'question' });
const vote = (b: Base, options: [string, MemberId[]][]): Post => ({
  ...b,
  type: 'vote',
  options: options.map(([label, voterIds], i) => ({ id: `o${i + 1}`, label, voterIds })),
});

const st = (x: number, y: number, rotate: number): StickerPlacement => ({ x, y, rotate });

export const otherBookPosts: Post[] = [
  // ── 불편한 편의점 ──
  comment(
    {
      id: 'b-jisu-14',
      bookId: 'pyeonuijeom',
      page: 14,
      authorId: 'jisu',
      title: '독고 첫 등장부터 정이 감',
      body: '말투는 투박한데 이상하게 믿음이 가는 사람이야',
      sticker: st(0.3, 0.35, -8),
      createdAt: '2026.06.12',
    },
    'fun',
  ),
  comment(
    {
      id: 'b-jisu-48',
      bookId: 'pyeonuijeom',
      page: 48,
      authorId: 'jisu',
      title: '삼각김밥 장면에서 울컥',
      body: '별거 아닌 친절이 이렇게 크게 느껴질 줄이야',
      sticker: st(0.68, 0.55, 10),
      createdAt: '2026.06.15',
    },
    'sad',
  ),
  question({
    id: 'b-hwayeon-77',
    bookId: 'pyeonuijeom',
    page: 77,
    authorId: 'hwayeon',
    title: '너희 단골 편의점 있어?',
    body: '이 책 읽고 나니까 동네 편의점 사장님 얼굴이 떠오르더라',
    sticker: st(0.5, 0.25, 4),
    createdAt: '2026.07.03',
  }),
  comment(
    {
      id: 'b-hwayeon-102',
      bookId: 'pyeonuijeom',
      page: 102,
      authorId: 'hwayeon',
      title: '염 여사님 너무 답답해',
      body: '아들 얘기만 나오면 왜 이렇게 약해지시는지…',
      sticker: st(0.35, 0.7, -12),
      createdAt: '2026.07.06',
    },
    'frustrated',
  ),
  vote(
    {
      id: 'b-minji-133',
      bookId: 'pyeonuijeom',
      page: 133,
      authorId: 'minji',
      title: '야간 알바 할 수 있다 vs 없다',
      body: '나는 절대 못 할 것 같아',
      sticker: st(0.7, 0.3, 14),
      createdAt: '2026.08.19',
    },
    [
      ['할 수 있다', ['jisu']],
      ['없다', ['minji', 'hwayeon']],
    ],
  ),
  comment(
    {
      id: 'b-minji-160',
      bookId: 'pyeonuijeom',
      page: 160,
      authorId: 'minji',
      title: '진상 손님 에피소드 화난다',
      body: '읽다가 내가 다 열받아서 책 덮을 뻔',
      sticker: st(0.28, 0.45, -6),
      createdAt: '2026.08.22',
    },
    'angry',
  ),
  comment(
    {
      id: 'b-minji-201',
      bookId: 'pyeonuijeom',
      page: 201,
      authorId: 'minji',
      title: '독고의 과거가 이거였다니',
      body: '반전 예상 못 했어 진짜로',
      sticker: st(0.6, 0.62, 9),
      createdAt: '2026.08.25',
    },
    'surprised',
  ),

  // ── 7년의 밤 ──
  comment(
    {
      id: 'b-hwayeon-22',
      bookId: '7nyeon',
      page: 22,
      authorId: 'hwayeon',
      title: '첫 장부터 숨 막혀',
      body: '안개 낀 세령호 묘사가 너무 생생해서 무서웠어',
      sticker: st(0.32, 0.3, -10),
      createdAt: '2026.06.13',
    },
    'surprised',
  ),
  comment(
    {
      id: 'b-hwayeon-95',
      bookId: '7nyeon',
      page: 95,
      authorId: 'hwayeon',
      title: '오영제 진짜 소름',
      body: '이런 사람이 이웃이면 어떡하지',
      sticker: st(0.66, 0.5, 12),
      createdAt: '2026.06.18',
    },
    'angry',
  ),
  question({
    id: 'b-minji-140',
    bookId: '7nyeon',
    page: 140,
    authorId: 'minji',
    title: '현수의 선택 이해돼?',
    body: '그날 밤 그 상황이면 너희는 어떻게 했을 것 같아?',
    sticker: st(0.5, 0.4, -4),
    createdAt: '2026.07.04',
  }),
  comment(
    {
      id: 'b-minji-188',
      bookId: '7nyeon',
      page: 188,
      authorId: 'minji',
      title: '서원이 불쌍해서 못 읽겠어',
      body: '아이가 무슨 죄야… 마음 아프다',
      sticker: st(0.3, 0.66, 7),
      createdAt: '2026.07.08',
    },
    'sad',
  ),
  vote(
    {
      id: 'b-yewon-251',
      bookId: '7nyeon',
      page: 251,
      authorId: 'yewon',
      title: '승환이 믿을 만한 사람이야?',
      body: '난 아직도 헷갈려',
      sticker: st(0.7, 0.28, -14),
      createdAt: '2026.08.20',
    },
    [
      ['믿는다', ['yewon', 'hwayeon']],
      ['못 믿는다', ['minji']],
    ],
  ),
  comment(
    {
      id: 'b-yewon-310',
      bookId: '7nyeon',
      page: 310,
      authorId: 'yewon',
      title: '전개가 너무 답답해',
      body: '진실이 눈앞에 있는데 아무도 몰라 ㅠㅠ',
      sticker: st(0.4, 0.55, 5),
      createdAt: '2026.08.24',
    },
    'frustrated',
  ),
  comment(
    {
      id: 'b-yewon-402',
      bookId: '7nyeon',
      page: 402,
      authorId: 'yewon',
      title: '마지막 장 읽고 멍해짐',
      body: '7년이라는 시간이 한꺼번에 밀려오는 느낌',
      sticker: st(0.62, 0.7, -9),
      createdAt: '2026.08.27',
    },
    'sad',
  ),

  // ── 급류 ──
  comment(
    {
      id: 'b-minji-18',
      bookId: 'geupryu',
      page: 18,
      authorId: 'minji',
      title: '도담이랑 해솔이 첫 만남 설렌다',
      body: '계곡 장면 묘사가 여름 냄새 나',
      sticker: st(0.3, 0.32, 8),
      createdAt: '2026.06.14',
    },
    'fun',
  ),
  comment(
    {
      id: 'b-minji-64',
      bookId: 'geupryu',
      page: 64,
      authorId: 'minji',
      title: '갑자기 이렇게 된다고?',
      body: '한 장 넘겼는데 분위기가 완전히 바뀜',
      sticker: st(0.65, 0.48, -11),
      createdAt: '2026.06.17',
    },
    'surprised',
  ),
  question({
    id: 'b-yewon-120',
    bookId: 'geupryu',
    page: 120,
    authorId: 'yewon',
    title: '첫사랑 다시 만나면 어떨 것 같아?',
    body: '도담이 마음이 너무 이해돼서 물어봄',
    sticker: st(0.5, 0.3, 3),
    createdAt: '2026.07.05',
  }),
  comment(
    {
      id: 'b-yewon-158',
      bookId: 'geupryu',
      page: 158,
      authorId: 'yewon',
      title: '서로 상처 주는 거 보기 힘들다',
      body: '둘 다 잘못이 없는데 왜 이렇게 됐을까',
      sticker: st(0.34, 0.64, -7),
      createdAt: '2026.07.09',
    },
    'sad',
  ),
  vote(
    {
      id: 'b-jisu-205',
      bookId: 'geupryu',
      page: 205,
      authorId: 'jisu',
      title: '해솔 vs 도담, 더 이해되는 쪽은?',
      body: '난 해솔 쪽이야',
      sticker: st(0.68, 0.36, 13),
      createdAt: '2026.08.21',
    },
    [
      ['해솔', ['jisu', 'minji']],
      ['도담', ['yewon']],
    ],
  ),
  comment(
    {
      id: 'b-jisu-240',
      bookId: 'geupryu',
      page: 240,
      authorId: 'jisu',
      title: '어른들 왜 그래 진짜',
      body: '애들한테 짐을 다 떠넘기는 거 너무 화나',
      sticker: st(0.36, 0.5, -5),
      createdAt: '2026.08.23',
    },
    'angry',
  ),
  comment(
    {
      id: 'b-jisu-276',
      bookId: 'geupryu',
      page: 276,
      authorId: 'jisu',
      title: '결말 보고 한참 앉아 있었어',
      body: '결국 물살을 건너는 이야기였구나',
      sticker: st(0.6, 0.68, 10),
      createdAt: '2026.08.26',
    },
    'fun',
  ),
];

const thread = (postId: string, lines: [MemberId, string][]): Reply[] =>
  lines.map(([authorId, text], i) => ({ id: `${postId}-r${i + 1}`, postId, authorId, text, createdAt: '2026.09.01' }));

export const otherBookReplies: Reply[] = [
  ...thread('b-hwayeon-77', [
    ['minji', '우리 집 앞 편의점 사장님 매일 인사해주셔!'],
    ['jisu', '난 늘 가는 곳만 가ㅋㅋ'],
  ]),
  ...thread('b-minji-133', [
    ['jisu', '난 밤에 잠 없어서 오히려 좋을 듯'],
    ['hwayeon', '체력 안 돼…'],
  ]),
  ...thread('b-minji-140', [
    ['yewon', '나라도 무서워서 도망쳤을 것 같아'],
    ['hwayeon', '이해는 되는데 용서는 안 돼'],
  ]),
  ...thread('b-yewon-251', [
    ['minji', '처음부터 수상했어'],
    ['hwayeon', '난 끝까지 믿을래'],
  ]),
  ...thread('b-yewon-120', [
    ['jisu', '반갑긴 할 것 같은데 어색하겠지'],
    ['minji', '상상만 해도 심장 떨려ㅋㅋ'],
  ]),
  ...thread('b-jisu-205', [
    ['yewon', '도담이 마음도 알아줘…'],
    ['minji', '해솔 쪽에 한 표 더!'],
  ]),
];
