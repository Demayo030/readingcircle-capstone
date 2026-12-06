import type { MemberId } from './types';

/** 완료된 교환독서 (홈 하단 시트, Figma 1:14964). 시연용 예시 데이터. */
export interface CompletedCircle {
  id: string;
  name: string;
  period: string;
  memberIds: MemberId[];
  books: { title: string; author: string }[];
  /** 모든 멤버가 리포트를 작성하면 true */
  reportReady: boolean;
  /** 최신순 정렬 기준 (종료일) */
  endedAt: string;
  /** 생성순 정렬 기준 */
  createdAt: string;
}

export const completedCircles: CompletedCircle[] = [
  {
    id: 'maeumbap-s1',
    name: '마음밥',
    period: '2026.09.30~2026.10.29',
    memberIds: ['yewon', 'jisu', 'hwayeon', 'minji'],
    books: [
      { title: '혼모노', author: '성해나' },
      { title: '급류', author: '정대건' },
      { title: '불편한 편의점', author: '김호연' },
      { title: '7년의 밤', author: '정유정' },
    ],
    reportReady: false,
    endedAt: '2026.10.29',
    createdAt: '2026.09.30',
  },
  {
    id: 'bookmark',
    name: '책갈피',
    period: '2026.06.01~2026.07.10',
    memberIds: ['yewon', 'minji', 'jisu'],
    books: [
      { title: '급류', author: '정대건' },
      { title: '혼모노', author: '성해나' },
      { title: '불편한 편의점', author: '김호연' },
    ],
    reportReady: true,
    endedAt: '2026.07.10',
    createdAt: '2026.06.01',
  },
  {
    id: 'weekend',
    name: '주말독서',
    period: '2026.03.02~2026.04.13',
    memberIds: ['hwayeon', 'jisu', 'yewon', 'minji'],
    books: [
      { title: '7년의 밤', author: '정유정' },
      { title: '불편한 편의점', author: '김호연' },
      { title: '혼모노', author: '성해나' },
      { title: '급류', author: '정대건' },
    ],
    reportReady: true,
    endedAt: '2026.04.13',
    createdAt: '2026.03.02',
  },
];
