import type { ImageSourcePropType } from 'react-native';

import type { Circle, CircleArt, CoverKey, ImageRef, PhotoKey } from './types';

export const coverImages: Record<CoverKey, ImageSourcePropType> = {
  honmono: require('../../assets/images/covers/honmono.jpg'),
  '7nyeon': require('../../assets/images/covers/7nyeon.jpg'),
  pyeonuijeom: require('../../assets/images/covers/pyeonuijeom.jpg'),
  geupryu: require('../../assets/images/covers/geupryu.jpg'),
  almond: require('../../assets/images/covers/almond.jpg'),
  dallergut: require('../../assets/images/covers/dallergut.jpg'),
  hyunam: require('../../assets/images/covers/hyunam.jpg'),
  farewell: require('../../assets/images/covers/farewell.jpg'),
  blank: require('../../assets/images/covers/blank.jpg'),
};

/** 책 표지: 카카오 검색으로 고른 책은 표지 주소, 아니면 앱에 들어 있는 표지 */
export const bookCover = (b: { cover: CoverKey; coverUrl?: string }): ImageSourcePropType =>
  b.coverUrl ? { uri: b.coverUrl } : coverImages[b.cover];

export const photoImages: Record<PhotoKey, ImageSourcePropType> = {
  'honmono-p120-a': require('../../assets/images/photos/honmono-p120-a.jpg'),
  'honmono-p120-b': require('../../assets/images/photos/honmono-p120-b.jpg'),
  'honmono-p120-c': require('../../assets/images/photos/honmono-p120-c.jpg'),
};

export const samplePhotoKeys = Object.keys(photoImages) as PhotoKey[];

export const images = {
  circleCover: require('../../assets/images/circle-cover-check.jpg'),
  paper: require('../../assets/images/paper-texture.jpg'),
  page: require('../../assets/images/page-texture.jpg'),
};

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
  return ref.kind === 'asset' ? photoImages[ref.key] : { uri: ref.uri };
}
