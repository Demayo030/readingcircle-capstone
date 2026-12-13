import type { MemberReport } from './reportStore';
import { TEST_CIRCLE_ID, TEST_MEMBER_MAP } from './testCircleSeed';
import type { MemberId } from './types';

/**
 * 시연용 예시 리포트. 서버가 없어 네 명이 모두 직접 쓰기 어려우므로,
 * 한 명이 리포트를 제출하면 아직 안 쓴 멤버는 이 예시로 채워져 바로 리포트가 도착한다.
 * (불편한 편의점 평균 별점·화연의 한 줄 평은 Figma 리포트확인4·6 문구)
 */
type Sample = Omit<MemberReport, 'submittedAt'>;

const samples: Record<string, Record<MemberId, Sample>> = {
  [TEST_CIRCLE_ID]: {
    yewon: {
      bestBookId: 't-pyeonuijeom',
      worstBookId: 't-geupryu',
      reviews: {
        't-honmono': { rating: 4, text: '단편마다 분위기가 달라서 지루할 틈이 없었다.' },
        't-pyeonuijeom': { rating: 5, text: '오랜만에 좋은 소설을 읽은 것 같은 느낌!' },
        't-7nyeon': { rating: 4, text: '긴장감 때문에 밤새 읽었다.' },
        't-geupryu': { rating: 3, text: '초반은 좋았는데 뒤로 갈수록 조금 아쉬웠다.' },
      },
      bestReader: { memberId: 'hwayeon', postId: 't-a-hwayeon-3', rating: 5, comment: '짤 선정이 늘 최고였어!' },
    },
    jisu: {
      bestBookId: 't-pyeonuijeom',
      worstBookId: 't-geupryu',
      reviews: {
        't-honmono': { rating: 3.5, text: '불편한데 자꾸 생각나는 이야기들.' },
        't-pyeonuijeom': { rating: 4, text: '개연성이 살짝 아쉽긴 하지만 가볍게 즐기기엔 좋았다.' },
        't-7nyeon': { rating: 4.5, text: '한 번 잡으면 놓을 수 없는 책.' },
        't-geupryu': { rating: 3, text: '문장은 예쁜데 전개가 느렸다.' },
      },
      bestReader: { memberId: 'hwayeon', postId: 't-a-hwayeon-61', rating: 4.5, comment: '현실 고증 댓글 덕분에 많이 웃었어' },
    },
    hwayeon: {
      bestBookId: 't-pyeonuijeom',
      worstBookId: 't-7nyeon',
      reviews: {
        't-honmono': { rating: 4, text: '진짜와 가짜에 대해 계속 생각하게 된다.' },
        't-pyeonuijeom': { rating: 5, text: '일상을 되돌아보도록 하는 책. 따뜻하고 친절하다.' },
        't-7nyeon': { rating: 3, text: '너무 무거워서 읽기 힘들었다.' },
        't-geupryu': { rating: 3.5, text: '두 사람의 감정선이 섬세했다.' },
      },
      bestReader: { memberId: 'jisu', postId: 't-a-jisu-10', rating: 5, comment: '질문 덕분에 이야기를 많이 나눴어' },
    },
    minji: {
      bestBookId: 't-honmono',
      worstBookId: 't-geupryu',
      reviews: {
        't-honmono': { rating: 4.5, text: '짧은데 여운이 길다.' },
        't-pyeonuijeom': { rating: 4, text: '이번 교환독서 책 중에 가장 마음에 들었다. 연극도 보고 싶다!' },
        't-7nyeon': { rating: 4, text: '마지막까지 긴장을 놓을 수 없었다.' },
        't-geupryu': { rating: 3, text: '기대보다는 평범했다.' },
      },
      bestReader: { memberId: 'hwayeon', postId: 't-p-hwayeon-link', rating: 4, comment: '노래 추천 찰떡이었어' },
    },
  },
};

/** 이 서클에서 아직 리포트를 안 쓴 멤버의 예시 리포트 */
export function sampleReports(
  circleId: string,
  ctx?: { bookIds: string[]; posts: { id: string; bookId: string; authorId: MemberId }[]; memberIds?: MemberId[] },
): Partial<Record<MemberId, Sample>> {
  if (samples[circleId]) {
    // 독서팟 멤버는 예원·서연·도윤: 예시(지수·화연 몫)를 독서팟 멤버 몫으로 옮긴다 (민지 몫은 쓰지 않음)
    const remapped: Partial<Record<MemberId, Sample>> = {};
    for (const [key, sample] of Object.entries(samples[circleId]) as [MemberId, Sample][]) {
      if (key === 'minji') continue;
      const id = TEST_MEMBER_MAP[key] ?? key;
      const reader = sample.bestReader.memberId;
      remapped[id] = { ...sample, bestReader: { ...sample.bestReader, memberId: TEST_MEMBER_MAP[reader] ?? reader } };
    }
    if (!ctx) return remapped;
    // 독서팟은 3명·3권이라 그 서클에 있는 멤버·책만 남긴다
    const out: Partial<Record<MemberId, Sample>> = {};
    for (const [id, sample] of Object.entries(remapped) as [MemberId, Sample][]) {
      if (ctx.memberIds && !ctx.memberIds.includes(id)) continue;
      const reviews = Object.fromEntries(Object.entries(sample.reviews).filter(([b]) => ctx.bookIds.includes(b)));
      const worst = ctx.bookIds.includes(sample.worstBookId)
        ? sample.worstBookId
        : (Object.entries(reviews).sort((a, b) => a[1].rating - b[1].rating)[0]?.[0] ?? ctx.bookIds[0]);
      out[id] = { ...sample, reviews, worstBookId: worst };
    }
    return out;
  }
  if (!ctx) return {};
  // 다른 서클(마음밥 등)은 독서팟 예시를 책 순서대로 옮겨 쓴다.
  // 베스트리더 댓글은 그 서클에 실제로 있는 댓글로 고른다.
  const base = samples[TEST_CIRCLE_ID];
  const testBooks = ['t-honmono', 't-pyeonuijeom', 't-7nyeon', 't-geupryu'];
  const mapBook = (id: string) => {
    const plain = id.replace(/^t-/, '');
    return ctx.bookIds.includes(plain) ? plain : (ctx.bookIds[testBooks.indexOf(id)] ?? ctx.bookIds[0]);
  };
  const postsIn = ctx.posts.filter((p) => ctx.bookIds.includes(p.bookId));
  const out: Partial<Record<MemberId, Sample>> = {};
  for (const [id, sample] of Object.entries(base) as [MemberId, Sample][]) {
    const reviews: Sample['reviews'] = {};
    for (const [b, r] of Object.entries(sample.reviews)) reviews[mapBook(b)] = r;
    const readerPost =
      postsIn.find((p) => p.authorId === sample.bestReader.memberId && p.authorId !== id) ??
      postsIn.find((p) => p.authorId !== id);
    if (!readerPost) continue;
    out[id] = {
      bestBookId: mapBook(sample.bestBookId),
      worstBookId: mapBook(sample.worstBookId),
      reviews,
      bestReader: { ...sample.bestReader, memberId: readerPost.authorId, postId: readerPost.id },
    };
  }
  return out;
}
