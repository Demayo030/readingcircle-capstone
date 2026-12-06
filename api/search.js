/**
 * 카카오 검색 중계 (Vercel 서버에서만 실행, 키는 앱 코드에 들어가지 않는다).
 *   /api/search?type=book&query=혼모노   → 다음 책 검색
 *   /api/search?type=place&query=콘하스   → 카카오 로컬 키워드 장소 검색
 * 키: Vercel 환경 변수 KAKAO_REST_KEY
 */
module.exports = async (req, res) => {
  const key = process.env.KAKAO_REST_KEY;
  const { type = 'book', query = '', size = '10' } = req.query || {};
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (!key) return res.status(500).json({ error: 'KAKAO_REST_KEY 환경 변수가 없어요.' });
  if (!String(query).trim()) return res.status(400).json({ error: 'query가 비어 있어요.' });
  const url =
    type === 'place'
      ? 'https://dapi.kakao.com/v2/local/search/keyword.json'
      : 'https://dapi.kakao.com/v3/search/book';
  const qs = new URLSearchParams({ query: String(query), size: String(Math.min(Number(size) || 10, 15)) });
  try {
    const r = await fetch(`${url}?${qs}`, { headers: { Authorization: `KakaoAK ${key}` } });
    const body = await r.json();
    res.setHeader('Cache-Control', 's-maxage=3600');
    return res.status(r.status).json(body);
  } catch (e) {
    return res.status(502).json({ error: '카카오 서버에 연결하지 못했어요.', detail: String(e) });
  }
};
