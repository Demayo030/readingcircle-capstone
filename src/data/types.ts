export type MemberId = 'yewon' | 'jisu' | 'hwayeon' | 'minji';

export interface Member {
  id: MemberId;
  name: string;
  color: string;
  isAdmin?: boolean;
}

export type CoverKey = 'honmono' | '7nyeon' | 'pyeonuijeom' | 'geupryu';
export type PhotoKey = 'honmono-p120-a' | 'honmono-p120-b' | 'honmono-p120-c';

/** 저장 가능한 이미지 참조: 앱에 포함된 예시 사진 또는 기기에서 고른 사진 */
export type ImageRef = { kind: 'asset'; key: PhotoKey } | { kind: 'uri'; uri: string };

export interface Book {
  id: string;
  title: string;
  author: string;
  totalPages: number;
  cover: CoverKey;
  /** 이번 차수에 이 책을 들고 있는 멤버 */
  holderId: MemberId;
}

export interface Circle {
  id: string;
  name: string;
  /** 표지에 표시되는 날짜 */
  date: string;
  round: number;
  memberIds: MemberId[];
  /** 사이클 순서: 위 → 오른쪽 → 아래 → 왼쪽 */
  bookIds: string[];
}

export type PostType = 'comment' | 'question' | 'vote' | 'link';

export type Emotion = 'fun' | 'surprised' | 'sad' | 'angry' | 'frustrated';

export interface VoteOption {
  id: string;
  label: string;
  voterIds: MemberId[];
}

export interface StickerPlacement {
  /** 페이지 폭 대비 중심 x (0~1) */
  x: number;
  /** 페이지 높이 대비 중심 y (0~1) */
  y: number;
  /** 회전 각도(도) */
  rotate: number;
}

export interface Post {
  id: string;
  bookId: string;
  page: number;
  type: PostType;
  authorId: MemberId;
  title: string;
  body: string;
  image?: ImageRef;
  emotion?: Emotion;
  options?: VoteOption[];
  link?: { url: string; title: string };
  sticker: StickerPlacement;
  createdAt: string;
}

export interface Reply {
  id: string;
  postId: string;
  authorId: MemberId;
  text: string;
  createdAt: string;
}

export interface AppData {
  version: number;
  currentUserId: MemberId | null;
  posts: Post[];
  replies: Reply[];
  /** 책별로 마지막에 본 페이지 */
  pageByBook: Record<string, number>;
}
