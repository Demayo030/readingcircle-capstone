import type { ImageSourcePropType } from 'react-native';

import type { CoverKey, ImageRef, PhotoKey } from './types';

export const coverImages: Record<CoverKey, ImageSourcePropType> = {
  honmono: require('../../assets/images/covers/honmono.png'),
  '7nyeon': require('../../assets/images/covers/7nyeon.png'),
  pyeonuijeom: require('../../assets/images/covers/pyeonuijeom.png'),
  geupryu: require('../../assets/images/covers/geupryu.png'),
};

export const photoImages: Record<PhotoKey, ImageSourcePropType> = {
  'honmono-p120-a': require('../../assets/images/photos/honmono-p120-a.jpg'),
  'honmono-p120-b': require('../../assets/images/photos/honmono-p120-b.jpg'),
  'honmono-p120-c': require('../../assets/images/photos/honmono-p120-c.jpg'),
};

export const samplePhotoKeys = Object.keys(photoImages) as PhotoKey[];

export const images = {
  circleCover: require('../../assets/images/circle-cover-check.png'),
  paper: require('../../assets/images/paper-texture.jpg'),
  page: require('../../assets/images/page-texture.jpg'),
};

export function imageSource(ref: ImageRef): ImageSourcePropType {
  return ref.kind === 'asset' ? photoImages[ref.key] : { uri: ref.uri };
}
