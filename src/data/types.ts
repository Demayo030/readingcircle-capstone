/** 예시 멤버(yewon·jisu·hwayeon·minji) + 회원가입으로 생긴 멤버(u-…) */
export type MemberId = string;

export interface Member {
  id: MemberId;
  name: string;
  color: string;
  isAdmin?: boolean;
}

/** 서클 표지 그림 */
export type CircleArt = 'check' | 'cake' | 'dots';

/** 뒤의 넷은 완료된 교환독서(책갈피)용으로 직접 만든 표지 */
export type CoverKey =
  | 'honmono'
  | '7nyeon'
  | 'pyeonuijeom'
  | 'geupryu'
  | 'almond'
  | 'dallergut'
  | 'hyunam'
  | 'farewell'
  /** 독서팟 예시 도서 (직접 만든 가상의 책 표지) */
  | 'summer'
  | 'laundry'
  | 'greenhouse'
  | 'blank'
  /** 검색 결과에 표지가 없을 때 쓰는 무늬 표지 */
  | `generic${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8}`;
export type PhotoKey =
  | 'honmono-p120-a'
  | 'honmono-p120-b'
  | 'honmono-p120-c'
  | 'honmono-p3-yewon'
  | 'honmono-p3-hwayeon'
  | 'honmono-p10-jisu'
  | 'honmono-p17-hwayeon'
  | 'honmono-p32-jisu'
  | 'honmono-p36-hwayeon'
  | 'honmono-p40-jisu'
  | 'honmono-p44-yewon'
  | 'honmono-p61-hwayeon'
  | 'honmono-p92-jisu'
  | 'honmono-p85-yewon'
  | 'honmono-p200-hwayeon'
  | 'react-surprised'
  | 'react-angry'
  | 'pen-broken';

/** 저장 가능한 이미지 참조: 앱에 포함된 예시 사진 또는 기기에서 고른 사진 */
/** asset key: 앱에 든 사진(PhotoKey) 또는 예시 글 id (postPhotos) */
export type ImageRef = { kind: 'asset'; key: PhotoKey | (string & {}) } | { kind: 'uri'; uri: string };

export interface Book {
  id: string;
  title: string;
  author: string;
  cover: CoverKey;
  /** 카카오 도서 검색으로 고른 책의 표지 주소 (있으면 cover 대신 쓴다) */
  coverUrl?: string;
  /** 차수별로 이 책을 읽는 멤버 (index 0 = 1차) */
  holders: MemberId[];
}

export interface Circle {
  id: string;
  name: string;
  /** 표지에 표시되는 날짜 */
  date: string;
  /** 현재 교환 차수 (1부터) */
  round: number;
  /** 사이클 자리 순서(위 → 오른쪽 → 아래 → 왼쪽). 멤버 자리는 고정, 책이 시계방향으로 넘어간다. */
  memberIds: MemberId[];
  bookIds: string[];
  /** 마지막 차수까지 다 읽었고 교환일도 지나서, 관리자가 교환독서를 종료할 수 있는 상태 */
  readingDone?: boolean;
  /** 교환 기간 (완료된 교환독서·리포트에 표시) */
  period?: string;
  /** 서클 표지 그림 (기본: 체크무늬) */
  coverArt?: CircleArt;
  /** 새 서클 만들기에서 고른 표지 사진 (있으면 coverArt 대신) */
  coverUri?: string;
  /** 관리자 (없으면 멤버의 isAdmin) */
  adminId?: MemberId;
  /** 초대했지만 아직 참여·도서 설정을 안 한 멤버 (새 서클 만들기 직후) */
  pendingIds?: MemberId[];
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
  /** 본문 이미지: 책 속 문장 사진 (필수) */
  image?: ImageRef;
  /** 댓글 이미지: 의견을 뒷받침하는 사진 (선택) */
  commentImage?: ImageRef;
  emotion?: Emotion;
  options?: VoteOption[];
  link?: { url: string; title: string };
  sticker: StickerPlacement;
  createdAt: string;
  /** 예시 글: 이 회차가 되어야 보인다 (마지막 차례 멤버의 글 등) */
  fromRound?: number;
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
  /** 서클별 현재 교환 차수 (홈의 '다음 회차로 넘기기'로 바뀜). 없으면 seed의 값 */
  roundByCircle?: Record<string, number>;
}
