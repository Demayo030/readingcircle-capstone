import { createElement } from 'react';

/** 웹: 유튜브 플레이어를 게시물 안에 그대로 띄운다 (누르는 순간 재생) */
export function YouTubePlayer({ id }: { id: string }) {
  return createElement('iframe', {
    src: `https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1`,
    title: 'YouTube 영상',
    allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen',
    allowFullScreen: true,
    style: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 0 },
  });
}
