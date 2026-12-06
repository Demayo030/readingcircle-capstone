import { Platform } from 'react-native';

/**
 * 카카오 검색 (책·장소).
 * 키는 앱에 넣지 않고 Vercel 서버 함수(/api/search)가 대신 붙여서 부른다.
 * - 웹(Vercel 배포): 같은 주소의 /api/search
 * - 앱(APK 등): EXPO_PUBLIC_API_BASE 또는 아래 기본 배포 주소
 * 실패하면 null → 화면에서 앱 내장 목록으로 대신한다.
 */
const DEFAULT_BASE = 'https://readingcircle-capstone-git-feature-mypage-auth-chat-ywy4.vercel.app';

function apiBase() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const h = window.location.hostname;
    // 로컬 개발 서버에는 서버 함수가 없으므로 배포 주소를 쓴다
    if (h.endsWith('vercel.app')) return '';
  }
  return process.env.EXPO_PUBLIC_API_BASE || DEFAULT_BASE;
}

// 같은 검색어는 다시 부르지 않는다 (사용량 절약)
const cache = new Map<string, unknown>();

async function call<T>(type: 'book' | 'place', query: string, size: number): Promise<T | null> {
  const q = query.trim();
  if (q.length < 2) return null;
  const key = `${type}|${q}|${size}`;
  if (cache.has(key)) return cache.get(key) as T;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    const r = await fetch(`${apiBase()}/api/search?type=${type}&size=${size}&query=${encodeURIComponent(q)}`, {
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (!r.ok) return null;
    const body = (await r.json()) as T;
    cache.set(key, body);
    return body;
  } catch {
    return null;
  }
}

export interface KakaoBook {
  isbn: string;
  title: string;
  author: string;
  publisher: string;
  year: string;
  thumbnail: string;
}

interface BookRes {
  documents: { isbn: string; title: string; authors: string[]; publisher: string; datetime: string; thumbnail: string }[];
}

export async function searchBooks(query: string): Promise<KakaoBook[] | null> {
  const r = await call<BookRes>('book', query, 10);
  if (!r?.documents) return null;
  return r.documents.map((d) => ({
    isbn: d.isbn.split(' ').pop() || d.isbn || d.title,
    title: d.title,
    author: d.authors.join(', '),
    publisher: d.publisher,
    year: d.datetime ? d.datetime.slice(0, 4) : '',
    // 검색 결과 썸네일(120×174)을 더 큰 크기로 받는다
    thumbnail: d.thumbnail ? d.thumbnail.replace('R120x174', 'R360x522') : '',
  }));
}

export interface KakaoPlace {
  id: string;
  name: string;
  address: string;
  category: string;
}

interface PlaceRes {
  documents: { id: string; place_name: string; road_address_name: string; address_name: string; category_name: string }[];
}

export async function searchPlaces(query: string): Promise<KakaoPlace[] | null> {
  const r = await call<PlaceRes>('place', query, 8);
  if (!r?.documents) return null;
  return r.documents.map((d) => ({
    id: d.id,
    name: d.place_name,
    address: d.road_address_name || d.address_name,
    category: d.category_name.split(' > ').pop() ?? '',
  }));
}
