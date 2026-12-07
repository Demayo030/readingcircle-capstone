import { Platform } from 'react-native';

import { fonts } from '@/theme/tokens';

/** 직접 등록하지 않은 책(카카오 검색 결과)에 쓰는 단색 표지 색 (펜 팔레트와 같은 계열) */
export const COVER_COLORS = ['#35438B', '#BE4B4D', '#4D7F51', '#3F3A33', '#5BC8D5', '#E26BA8', '#8E44A0', '#C35E32'];

/** 같은 책은 항상 같은 색 (제목·ISBN으로 정한다) */
export function coverIndex(seed: string) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % COVER_COLORS.length;
}

/**
 * 웹: 단색 바탕에 제목·지은이를 적은 표지 그림(data URI)을 만든다. 앱에서는 undefined → 단색 표지 그림만 쓴다.
 */
export function makeColorCover(title: string, author: string, seed: string): string | undefined {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return undefined;
  const W = 300;
  const H = 430;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;
  const bg = COVER_COLORS[coverIndex(seed)];
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  // 책등 그림자
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, 0, 12, H);
  const light = bg === '#5BC8D5';
  ctx.fillStyle = light ? '#1F2A44' : '#FBFAFA';
  // 제목: 글자 단위로 줄바꿈 (최대 4줄)
  ctx.font = `30px "${fonts.bold}", sans-serif`;
  const lines: string[] = [];
  let line = '';
  for (const ch of title) {
    if (ctx.measureText(line + ch).width > W - 70) {
      lines.push(line);
      line = ch.trimStart();
    } else line += ch;
  }
  if (line) lines.push(line);
  const shown = lines.slice(0, 4);
  if (lines.length > 4) shown[3] = `${shown[3].slice(0, -1)}…`;
  shown.forEach((l, i) => ctx.fillText(l, 36, 80 + i * 40));
  ctx.font = `18px "${fonts.medium}", sans-serif`;
  ctx.globalAlpha = 0.85;
  ctx.fillText(author.length > 16 ? `${author.slice(0, 15)}…` : author, 36, H - 40);
  ctx.globalAlpha = 1;
  return canvas.toDataURL('image/jpeg', 0.85);
}
