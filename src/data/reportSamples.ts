import type { MemberReport } from './reportStore';
import { TEST_CIRCLE_ID } from './testCircleSeed';
import type { MemberId } from './types';

/**
 * 시연용 예시 리포트. 서버가 없어 네 명이 모두 직접 쓰기 어려우므로,
 * 한 명이 리포트를 제출하면 아직 안 쓴 멤버는 이 예시로 채워져 바로 리포트가 도착한다.
 * (불편한 편의점 평균 별점·화연의 한 줄 평은 Figma 리포트확인4·6 문구)
 */
type Sample = Omit<MemberReport, 'submittedAt'>;

/** 다른 서클(마음밥 등)에 책 순서대로 옮겨 쓰는 예시 */
const BASE: Record<MemberId, Sample> = {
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
};

/** 독서팟(예원·서연·도윤, 가상의 책 세 권) 예시 리포트 */
const DOKSEOPOT: Record<MemberId, Sample> = {
  yewon: {
    bestBookId: 't-greenhouse',
    worstBookId: 't-laundry',
    reviews: {
      't-summer': { rating: 4.5, text: '첫 장부터 마지막 장까지 여름 냄새가 났다.' },
      't-laundry': { rating: 3.5, text: '설정은 신선했는데 중반이 조금 늘어졌다.' },
      't-greenhouse': { rating: 5, text: '천천히 걷고 싶어지는 책. 올해의 책!' },
    },
    bestReader: {
      memberId: 'seoyeon',
      postId: 'd-seoyeon-summer-48',
      rating: 5,
      comment: '질문 덕분에 다 같이 이야기 많이 했어',
    },
  },
  seoyeon: {
    bestBookId: 't-summer',
    worstBookId: 't-laundry',
    reviews: {
      't-summer': { rating: 5, text: '답장하지 못한 편지들이 계속 생각난다.' },
      't-laundry': { rating: 4, text: '자정의 세탁소라는 설정이 오래 남는다.' },
      't-greenhouse': { rating: 4.5, text: '할머니 화분 장면에서 펑펑 울었다.' },
    },
    bestReader: { memberId: 'yewon', postId: 'd-yewon-laundry-63', rating: 4.5, comment: '세탁소 질문 너무 재밌었어ㅋㅋ' },
  },
  doyun: {
    bestBookId: 't-greenhouse',
    worstBookId: 't-summer',
    reviews: {
      't-summer': { rating: 3.5, text: '잔잔해서 좋았지만 조금 심심했다.' },
      't-laundry': { rating: 4.5, text: '주인 정체가 궁금해서 밤새 읽었다.' },
      't-greenhouse': { rating: 4.5, text: '읽고 나서 식물원에 다녀왔다.' },
    },
    bestReader: { memberId: 'seoyeon', postId: 'd-seoyeon-greenhouse-66', rating: 5, comment: '화분 이야기 공유해 줘서 고마워' },
  },
};

/** 이 서클에서 아직 리포트를 안 쓴 멤버의 예시 리포트 */
export function sampleReports(
  circleId: string,
  ctx?: { bookIds: string[]; posts: { id: string; bookId: string; authorId: MemberId }[]; memberIds?: MemberId[] },
): Partial<Record<MemberId, Sample>> {
  if (circleId === TEST_CIRCLE_ID) {
    if (!ctx) return DOKSEOPOT;
    const out: Partial<Record<MemberId, Sample>> = {};
    for (const [id, sample] of Object.entries(DOKSEOPOT) as [MemberId, Sample][]) {
      if (ctx.memberIds && !ctx.memberIds.includes(id)) continue;
      out[id] = sample;
    }
    return out;
  }
  if (!ctx) return {};
  // 다른 서클(마음밥 등)은 독서팟 예시를 책 순서대로 옮겨 쓴다.
  // 베스트리더 댓글은 그 서클에 실제로 있는 댓글로 고른다.
  const base = BASE;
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
