/** 링크 게시물용 주소 도우미 */

/** 'youtu.be/xx'처럼 http가 빠진 주소도 받는다. 올바르지 않으면 null */
export function normalizeUrl(raw: string): string | null {
  const t = raw.trim();
  if (!t || /\s/.test(t)) return null;
  const withScheme = /^https?:\/\//i.test(t) ? t : `https://${t}`;
  try {
    const u = new URL(withScheme);
    return u.hostname.includes('.') ? u.toString() : null;
  } catch {
    return null;
  }
}

/** 링크 카드에 보일 이름 */
export function linkLabel(url: string) {
  const host = new URL(url).hostname.replace(/^www\./, '');
  return /(^|\.)youtu(\.be|be\.com)$/.test(host) ? 'YouTube 영상' : host;
}

/** 유튜브 주소면 영상 id */
export function youtubeId(url: string) {
  const m = url.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/)([\w-]{6,})/);
  return m?.[1];
}
