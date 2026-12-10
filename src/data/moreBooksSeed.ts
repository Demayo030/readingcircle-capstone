import type { Emotion, MemberId, Post, PostType, Reply } from './types';

/**
 * 마음밥 서클 네 권에 더 넣은 예시 글.
 * - 3차까지: 그 책을 이미 읽은 멤버의 글을 책마다 더 넣는다 (리포트의 베스트리더 글 고르기에서 책마다 글이 보이도록)
 * - 4차(fromRound: 4): 마지막 차례 멤버가 쓴 글. 4차 교환이 시작되어야 보인다 (모든 교환이 끝난 리포트에 반영)
 *   혼모노 → 민지, 불편한 편의점 → 예원, 7년의 밤 → 지수, 급류 → 화연
 * 날짜는 alignSeedDates가 작성자의 차례 기간에 맞춰 다시 매긴다.
 */

type Extra = { emotion?: Emotion; options?: [string, MemberId[]][]; fromRound?: number };

let n = 0;
const post = (
  bookId: string,
  page: number,
  authorId: MemberId,
  type: PostType,
  title: string,
  body: string,
  extra: Extra = {},
): Post => {
  n += 1;
  // 스티커는 페이지 위에 고르게 흩어지도록
  const x = 0.22 + ((n * 37) % 56) / 100;
  const y = 0.25 + ((n * 23) % 50) / 100;
  return {
    id: `m-${authorId}-${bookId}-${page}`,
    bookId,
    page,
    type,
    authorId,
    title,
    body,
    emotion: type === 'comment' ? (extra.emotion ?? 'fun') : undefined,
    options: extra.options?.map(([label, voterIds], i) => ({ id: `o${i + 1}`, label, voterIds })),
    sticker: { x, y, rotate: ((n * 13) % 24) - 12 },
    createdAt: '2026.09.01',
    ...(extra.fromRound ? { fromRound: extra.fromRound } : {}),
  };
};
const R4 = { fromRound: 4 } as const;

export const moreBookPosts: Post[] = [
  // ── 혼모노 (4차: 민지) ──
  post(
    'honmono',
    17,
    'minji',
    'comment',
    '표제작 첫 장면부터 강렬',
    '신이 떠났다는 걸 혼자 알아차리는 무당의 불안이 너무 생생하게 그려져서 숨죽이고 읽었어',
    { ...R4, emotion: 'surprised' },
  ),
  post(
    'honmono',
    42,
    'minji',
    'question',
    '진짜와 가짜의 기준이 뭘까?',
    '제목이 ‘진짜’라는 뜻이라는 걸 알고 나니까 다르게 읽히더라. 다들 이 소설에서 누가 진짜라고 생각해?',
    R4,
  ),
  post(
    'honmono',
    88,
    'minji',
    'comment',
    '젊은 무당 보면서 묘하게 화남',
    '실력보다 화제성이 먼저인 분위기가 요즘이랑 너무 닮아서 씁쓸했어',
    { ...R4, emotion: 'angry' },
  ),
  post(
    'honmono',
    151,
    'minji',
    'comment',
    '단편마다 분위기가 다 달라',
    '한 권 안에 장르가 여러 개 들어 있는 느낌! 다음 편으로 넘어갈 때마다 기대됐어',
    R4,
  ),

  // ── 불편한 편의점 (3차까지: 지수·화연·민지 / 4차: 예원) ──
  post(
    'pyeonuijeom',
    63,
    'jisu',
    'question',
    '독고 씨는 왜 옥수수수염차만 마실까?',
    '계속 그것만 찾는 게 괜히 신경 쓰여. 뒤에 이유가 나오는 거 맞지?',
  ),
  post(
    'pyeonuijeom',
    118,
    'hwayeon',
    'comment',
    '오 여사 아들 얘기 너무 현실적',
    '다 큰 아들이랑 말 한마디 하기가 이렇게 어렵다니… 엄마 생각나서 마음이 짠했어',
    { emotion: 'sad' },
  ),
  post('pyeonuijeom', 151, 'hwayeon', 'vote', '편의점 알바, 해본다면?', '독고 씨처럼 야간 vs 시현이처럼 주간', {
    options: [
      ['야간 (조용해서 좋아)', ['hwayeon', 'minji']],
      ['주간 (사람 구경이 재밌어)', ['jisu']],
    ],
  }),
  post(
    'pyeonuijeom',
    224,
    'minji',
    'comment',
    '인경 작가 에피소드 최고',
    '글이 막힐 때 편의점에서 사람들을 관찰하는 장면, 나도 과제할 때 카페 가는 이유랑 똑같아서 웃었어',
  ),
  post(
    'pyeonuijeom',
    32,
    'yewon',
    'comment',
    '청파동 골목이 눈에 그려져',
    '묘사가 너무 생생해서 동네 편의점 지나갈 때마다 독고 씨 찾게 돼',
    R4,
  ),
  post(
    'pyeonuijeom',
    96,
    'yewon',
    'question',
    '다들 ‘참참참’ 먹어봤어?',
    '참깨라면에 참치김밥, 참이슬… 이 조합 진짜 한 번 먹어보고 싶다ㅋㅋ 교환하는 날 편의점 들를까?',
    R4,
  ),
  post(
    'pyeonuijeom',
    187,
    'yewon',
    'comment',
    '경만 아저씨 편에서 울컥',
    '편의점이 누군가한테는 하루를 버티는 쉼터였구나 싶어서 마음이 따뜻해졌어',
    { ...R4, emotion: 'sad' },
  ),
  post(
    'pyeonuijeom',
    262,
    'yewon',
    'comment',
    '독고 씨 정체 알고 다시 보니까',
    '처음부터 툭툭 던지던 말들이 전혀 다르게 들려. 첫 장으로 돌아가서 다시 읽고 싶어짐',
    { ...R4, emotion: 'surprised' },
  ),

  // ── 7년의 밤 (3차까지: 화연·민지·예원 / 4차: 지수) ──
  post(
    '7nyeon',
    11,
    'hwayeon',
    'comment',
    '첫 줄부터 숨이 턱',
    '아버지의 사형 집행인이었다는 고백으로 시작하는데 이걸 어떻게 안 읽어…',
    { emotion: 'surprised' },
  ),
  post(
    '7nyeon',
    77,
    'minji',
    'question',
    '최현수는 왜 바로 신고하지 않았을까?',
    '사고 직후에 신고했다면 이렇게까지 커지지 않았을 텐데. 다들 그 상황이면 어떻게 했을 것 같아?',
  ),
  post(
    '7nyeon',
    233,
    'minji',
    'comment',
    '댐 수문 장면 읽다가 책 덮음',
    '마을이 잠기는 장면이 너무 무서워서 잠깐 쉬었다가 다시 읽었어',
    { emotion: 'frustrated' },
  ),
  post('7nyeon', 180, 'yewon', 'vote', '더 무섭게 느껴진 사람은?', '읽으면서 제일 소름 돋았던 인물 골라줘', {
    options: [
      ['오영제', ['yewon', 'minji']],
      ['그날 밤의 최현수', ['hwayeon']],
    ],
  }),
  post(
    '7nyeon',
    45,
    'jisu',
    'comment',
    '세령호 묘사 너무 음산해',
    '안개 낀 호수랑 댐 얘기 나올 때마다 소름. 밤에 읽다가 불 켜고 잤어',
    { ...R4, emotion: 'surprised' },
  ),
  post(
    '7nyeon',
    128,
    'jisu',
    'question',
    '승환이는 왜 끝까지 서원이 곁에 있었을까?',
    '자기 인생도 꼬였는데 7년 동안 서원이를 지킨 이유가 궁금해. 다들 어떻게 읽었어?',
    R4,
  ),
  post(
    '7nyeon',
    296,
    'jisu',
    'comment',
    '오영제의 집착이 제일 섬뜩',
    '딸을 사랑한 게 아니라 소유한 것 같아서 읽는 내내 화가 났어',
    { ...R4, emotion: 'angry' },
  ),
  post(
    '7nyeon',
    451,
    'jisu',
    'comment',
    '결국 서원이의 이야기였구나',
    '마지막 장을 덮고 한참 멍하게 있었어. 7년이라는 시간이 다르게 느껴져',
    { ...R4, emotion: 'sad' },
  ),

  // ── 급류 (3차까지: 민지·예원·지수 / 4차: 화연) ──
  post(
    'geupryu',
    37,
    'minji',
    'comment',
    '진평 계곡이 무섭게 느껴져',
    '물살을 묘사하는 문장이 계속 마음에 걸려. 여름에 읽으니까 더 오싹했어',
    { emotion: 'frustrated' },
  ),
  post(
    'geupryu',
    92,
    'yewon',
    'question',
    '도담이는 해솔이를 원망했을까?',
    '부모님 일 이후에도 둘이 다시 이어질 수 있었던 이유가 궁금해. 다들 어떻게 읽었어?',
  ),
  post(
    'geupryu',
    171,
    'yewon',
    'comment',
    '좋아하던 걸 놓는 마음',
    '도담이가 물을 피하게 되는 장면, 그 마음이 너무 이해돼서 한참 멈춰 있었어',
    { emotion: 'sad' },
  ),
  post('geupryu', 229, 'jisu', 'vote', '두 사람의 재회, 어땠어?', '너무 빨랐다 vs 딱 좋았다', {
    options: [
      ['너무 빨랐다', ['jisu']],
      ['딱 좋았다', ['yewon', 'minji']],
    ],
  }),
  post('geupryu', 25, 'hwayeon', 'comment', '첫 만남이 너무 풋풋해', '열일곱 도담이랑 해솔이가 처음 마주칠 때 나까지 설렜어', R4),
  post('geupryu', 140, 'hwayeon', 'comment', '진평을 떠나는 장면', '도망치듯 떠나는 게 마음 아팠어. 누구도 탓할 수 없어서 더', {
    ...R4,
    emotion: 'sad',
  }),
  post(
    'geupryu',
    212,
    'hwayeon',
    'question',
    '사랑으로 상처가 나을 수 있을까?',
    '둘이 서로를 붙잡는 게 치유인지 상처의 반복인지 헷갈렸어. 다들 어떻게 생각해?',
    R4,
  ),
  post(
    'geupryu',
    268,
    'hwayeon',
    'comment',
    '마지막 장면의 물빛',
    '처음엔 무섭기만 하던 물이 마지막엔 다르게 보였어. 제목이 이렇게 읽힐 줄은 몰랐다',
    { ...R4, emotion: 'surprised' },
  ),
];

const thread = (postId: string, lines: [MemberId, string][]): Reply[] =>
  lines.map(([authorId, text], i) => ({ id: `${postId}-r${i + 1}`, postId, authorId, text, createdAt: '2026.09.01' }));
const id = (bookId: string, page: number, author: MemberId) => `m-${author}-${bookId}-${page}`;

/** 답글 쓴 사람은 그 글이 보일 때 이미 그 책을 읽은 멤버만 */
export const moreBookReplies: Reply[] = [
  ...thread(id('honmono', 42, 'minji'), [
    ['yewon', '난 끝까지 자기 방식을 지킨 쪽이 진짜 같았어'],
    ['hwayeon', '나는 둘 다 가짜 같아서 더 슬펐어…'],
    ['jisu', '이 질문 리포트 베스트 질문 각이다'],
  ]),
  ...thread(id('honmono', 88, 'minji'), [['jisu', '인정. 근데 그것도 생존 방식이라 이해는 가']]),
  ...thread(id('pyeonuijeom', 63, 'jisu'), [
    ['hwayeon', '나 이거 궁금해서 뒤에 먼저 볼 뻔'],
    ['minji', '끝까지 읽어봐! 이유 알면 짠해'],
  ]),
  ...thread(id('pyeonuijeom', 118, 'hwayeon'), [['jisu', '나도 이 부분에서 엄마한테 전화했어']]),
  ...thread(id('pyeonuijeom', 96, 'yewon'), [
    ['jisu', '콜! 교환 끝나고 편의점 가자ㅋㅋ'],
    ['minji', '참이슬은 빼고 참깨라면만…'],
    ['hwayeon', '나 참치김밥 담당'],
  ]),
  ...thread(id('pyeonuijeom', 262, 'yewon'), [['hwayeon', '두 번째 읽을 때 진짜 다르게 읽혀!']]),
  ...thread(id('7nyeon', 77, 'minji'), [
    ['hwayeon', '나라도 패닉 와서 못 했을 것 같아'],
    ['yewon', '그래도 신고했어야지… 그 선택 하나로 다 무너졌잖아'],
  ]),
  ...thread(id('7nyeon', 128, 'jisu'), [
    ['minji', '승환이도 그날 밤에 대한 죄책감이 있었던 것 같아'],
    ['yewon', '난 그냥 서원이를 진심으로 아낀 거라고 믿을래'],
    ['hwayeon', '승환이 최애 등극'],
  ]),
  ...thread(id('7nyeon', 296, 'jisu'), [['hwayeon', '이 인물 나올 때마다 숨 참고 읽었어']]),
  ...thread(id('geupryu', 92, 'yewon'), [
    ['minji', '원망보다는 같이 무너진 느낌이었어'],
    ['jisu', '서로밖에 그 마음을 모르니까 끌린 것 같아'],
  ]),
  ...thread(id('geupryu', 212, 'hwayeon'), [
    ['yewon', '난 결국 회복 쪽이라고 봤어. 마지막 장면 때문에'],
    ['minji', '반복이라고 생각했는데 듣고 보니 그럴 수도'],
    ['jisu', '이 질문 너무 좋다… 리포트에 넣자'],
  ]),
  ...thread(id('geupryu', 268, 'hwayeon'), [['yewon', '맞아 제목 의미가 마지막에 확 와닿았어']]),
];
