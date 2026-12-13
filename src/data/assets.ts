import type { ImageSourcePropType } from 'react-native';

import { coverIndex } from './colorCover';
import type { Circle, CircleArt, CoverKey, ImageRef, PhotoKey } from './types';
import { postPhotos } from './postPhotos';

/** 직접 등록하지 않은 책: 제목으로 정해지는 단색 표지 (같은 책은 항상 같은 색) */
export function genericCover(seed: string): CoverKey {
  return `generic${coverIndex(seed) + 1}` as CoverKey;
}

export const coverImages: Record<CoverKey, ImageSourcePropType> = {
  honmono: require('../../assets/images/covers/honmono.jpg'),
  '7nyeon': require('../../assets/images/covers/7nyeon.jpg'),
  pyeonuijeom: require('../../assets/images/covers/pyeonuijeom.jpg'),
  geupryu: require('../../assets/images/covers/geupryu.jpg'),
  almond: require('../../assets/images/covers/almond.jpg'),
  dallergut: require('../../assets/images/covers/dallergut.jpg'),
  hyunam: require('../../assets/images/covers/hyunam.jpg'),
  farewell: require('../../assets/images/covers/farewell.jpg'),
  summer: require('../../assets/images/covers/summer.jpg'),
  laundry: require('../../assets/images/covers/laundry.jpg'),
  greenhouse: require('../../assets/images/covers/greenhouse.jpg'),
  blank: require('../../assets/images/covers/blank.jpg'),
  generic1: require('../../assets/images/covers/generic1.jpg'),
  generic2: require('../../assets/images/covers/generic2.jpg'),
  generic3: require('../../assets/images/covers/generic3.jpg'),
  generic4: require('../../assets/images/covers/generic4.jpg'),
  generic5: require('../../assets/images/covers/generic5.jpg'),
  generic6: require('../../assets/images/covers/generic6.jpg'),
  generic7: require('../../assets/images/covers/generic7.jpg'),
  generic8: require('../../assets/images/covers/generic8.jpg'),
};

/** 책 표지: 카카오 검색으로 고른 책은 표지 주소, 아니면 앱에 들어 있는 표지 */
export const bookCover = (b: { cover: CoverKey; coverUrl?: string }): ImageSourcePropType =>
  b.coverUrl ? { uri: b.coverUrl } : coverImages[b.cover];

export const photoImages: Record<PhotoKey, ImageSourcePropType> = {
  'honmono-p120-a': require('../../assets/images/photos/honmono-p120-a.jpg'),
  'honmono-p120-b': require('../../assets/images/photos/honmono-p120-b.jpg'),
  'honmono-p120-c': require('../../assets/images/photos/honmono-p120-c.jpg'),
  // 예시 글마다 그 내용에 맞춘 책 속 문장 사진 · 댓글 사진
  'honmono-p3-yewon': require('../../assets/images/photos/honmono-p3-yewon.jpg'),
  'honmono-p3-hwayeon': require('../../assets/images/photos/honmono-p3-hwayeon.jpg'),
  'honmono-p10-jisu': require('../../assets/images/photos/honmono-p10-jisu.jpg'),
  'honmono-p17-hwayeon': require('../../assets/images/photos/honmono-p17-hwayeon.jpg'),
  'honmono-p32-jisu': require('../../assets/images/photos/honmono-p32-jisu.jpg'),
  'honmono-p36-hwayeon': require('../../assets/images/photos/honmono-p36-hwayeon.jpg'),
  'honmono-p40-jisu': require('../../assets/images/photos/honmono-p40-jisu.jpg'),
  'honmono-p44-yewon': require('../../assets/images/photos/honmono-p44-yewon.jpg'),
  'honmono-p61-hwayeon': require('../../assets/images/photos/honmono-p61-hwayeon.jpg'),
  'honmono-p92-jisu': require('../../assets/images/photos/honmono-p92-jisu.jpg'),
  'honmono-p85-yewon': require('../../assets/images/photos/honmono-p85-yewon.jpg'),
  'honmono-p200-hwayeon': require('../../assets/images/photos/honmono-p200-hwayeon.jpg'),
  'react-surprised': require('../../assets/images/photos/react-surprised.jpg'),
  'react-angry': require('../../assets/images/photos/react-angry.jpg'),
  'pen-broken': require('../../assets/images/photos/pen-broken.jpg'),
};

export const samplePhotoKeys = Object.keys(photoImages) as PhotoKey[];

export const images = {
  circleCover: require('../../assets/images/circle-cover-check.jpg'),
  paper: require('../../assets/images/paper-texture.jpg'),
  page: require('../../assets/images/page-texture.jpg'),
  /** 프로필 사진을 정하기 전 기본 사진 (Reading Circle R 아이콘) */
  // 프로필 사진을 등록하지 않은 계정의 기본 프로필 = 앱 아이콘
  defaultAvatar: require('../../assets/images/default-avatar.png'),
};

/** 시연 계정이 처음부터 등록해 둔 프로필 사진 (Pixabay 무료 이미지) */
export const memberAvatars: Record<string, ImageSourcePropType> = {
  yewon: require('../../assets/images/avatars/yewon.jpg'),
  jisu: require('../../assets/images/avatars/jisu.jpg'),
  hwayeon: require('../../assets/images/avatars/hwayeon.jpg'),
  minji: require('../../assets/images/avatars/minji.jpg'),
  seoyeon: require('../../assets/images/avatars/seoyeon.jpg'),
  doyun: require('../../assets/images/avatars/doyun.jpg'),
};

/** '기본 이미지로 설정'을 고른 경우 (시연 계정의 처음 사진 대신 앱 아이콘) */
export const DEFAULT_PHOTO = 'default';

/** 프로필 사진: 직접 등록한 사진 → 시연 계정의 처음 사진 → 앱 아이콘 */
export const avatarSource = (id: string, photoUri?: string): ImageSourcePropType =>
  photoUri && photoUri !== DEFAULT_PHOTO ? { uri: photoUri } : (!photoUri && memberAvatars[id]) || images.defaultAvatar;

const circleArts: Record<CircleArt, ImageSourcePropType> = {
  check: require('../../assets/images/circle-cover-check.jpg'),
  // 리포트작성21(리포트 제출 완료된 뒤의 홈화면, 1:14873)의 표지
  cake: require('../../assets/images/circle-cover-cake.jpg'),
  dots: require('../../assets/images/circle-dots.jpg'),
};

/** 서클 표지 그림 */
export function circleArt(circle: Pick<Circle, 'coverArt' | 'coverUri'>): ImageSourcePropType {
  if (circle.coverUri) return { uri: circle.coverUri };
  return circleArts[circle.coverArt ?? 'check'];
}

export function imageSource(ref: ImageRef): ImageSourcePropType {
  return ref.kind === 'asset' ? (photoImages[ref.key as PhotoKey] ?? postPhotos[ref.key]) : { uri: ref.uri };
}
