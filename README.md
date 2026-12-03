# Reading Circle

교환독서 앱 **Reading Circle** 캡스톤 과제 저장소입니다. Figma 디자인을 실제로 동작하는 hi-fi 앱으로 옮긴 것으로, 출시용이 아닌 **과제 시연용**입니다.

- React Native + Expo (SDK 58, Expo Router) — 하나의 코드로 **안드로이드 APK**와 **웹**을 함께 만듭니다.
- UI는 안드로이드 기준(Figma 430 폭)으로 맞추고 화면 폭에 따라 비례 조정합니다.
- 서버 없이 기기 안(AsyncStorage / 웹은 localStorage)에 저장합니다. 예시 멤버 4명(예원·지수·화연·민지)과 예시 게시물이 미리 들어 있습니다.

## 1차 범위 (구현 완료)

| 화면 | Figma 노드 | 내용 |
| --- | --- | --- |
| 로그인(시연용) | — | 멤버를 골라 입장, 예시 데이터 초기화 |
| 홈 | 15:15693 | 서클 표지(체크무늬 + 도서 표지 묶음), 멤버 색상 |
| 서클(교환독서 사이클) | 103:17878 | 교환 차수, 4권 도서와 현재 보유 멤버 |
| 도서별 게시판 | 1:2306, 1:2188 | 1쪽은 표지, 그 외 줄노트 페이지 + 게시물 스티커 / 하단 슬라이더·좌우 스와이프로 페이지 이동 |
| 게시물 보기 | 1:2325, 1:3275, 1:3085~, 1:3302 | 댓글·질문·투표·링크 4종, 답글 달기, 투표하기/다시 투표하기 |
| 게시물 작성 | 1:4420~1:6541, 1:5047~1:6565 | 댓글(감정 선택), 투표(항목 편집) → 페이지에 스티커 배치 |

질문·링크 작성, 알림, 마이페이지, 필터(아카이빙), 리포트, 서클 만들기/참여 등은 버튼만 있고 안내 메시지를 띄웁니다(다음 단계 범위).

## 실행하기

```bash
npm install
npm run web        # 브라우저에서 확인 (http://localhost:8081)
npm start          # Expo Go 앱으로 QR 찍어서 안드로이드에서 확인
```

시연 데이터를 처음 상태로 돌리려면 로그인 화면 아래 **예시 데이터로 초기화**를 누르세요.

## 웹 배포 (Vercel, 아이폰 확인용)

1. [vercel.com](https://vercel.com)에서 이 GitHub 저장소를 Import 합니다.
2. Framework Preset은 **Other** 그대로 두면 됩니다. 빌드 설정은 `vercel.json`에 들어 있습니다.
   - Build: `npm run build:web` (Expo 웹 내보내기 + PWA 태그 추가)
   - Output: `dist`
3. 이후 `main`에 푸시할 때마다 자동으로 다시 배포됩니다.

- **아이폰**: 사파리로 링크 열기 → 공유 → **홈 화면에 추가** → 홈 화면 아이콘으로 열면 주소창 없이 전체 화면으로 열립니다.
- **PC**: 화면 가운데에 폰 크기(430×932) 프레임으로 보입니다.

로컬에서 배포본 확인: `npm run build:web && npm run serve:web`

## 안드로이드 APK 만들기 (Expo EAS 클라우드 빌드)

처음 한 번:

```bash
npx eas-cli@latest login        # Expo 계정 로그인 (expo.dev에서 무료 가입)
npx eas-cli@latest init         # 프로젝트 연결 — app.json에 projectId가 추가되니 커밋하세요
```

APK 빌드 (`eas.json`의 `preview` 프로필 = APK 출력):

```bash
npm run build:apk
# = npx eas-cli@latest build -p android --profile preview
```

빌드가 끝나면 터미널과 expo.dev에 **다운로드 링크/QR**이 나옵니다. 폰에서 받아 설치하면 됩니다(“출처를 알 수 없는 앱” 설치 허용 필요). 처음 빌드 때 키스토어 생성 여부를 물으면 `Y`로 EAS가 만들게 두면 됩니다.

## 폴더 구조

```
src/
  app/                 화면(Expo Router: 파일 = 화면)
    login.tsx          시연용 로그인
    home.tsx           홈
    circle/[circleId]  서클(교환독서 사이클)
    book/[bookId]      도서별 게시판
    post/[postId]      게시물 보기
    write/[bookId]     게시물 작성 (?type=comment|vote)
  components/          공통 컴포넌트 (TopBar, BookPage, Sticker, PageSlider, PostParts …)
  theme/tokens.ts      디자인 토큰 (색상·폰트·간격·라운드·그림자)
  data/                예시 데이터(seed), 저장소(store), 이미지 매핑
assets/
  fonts/               KoPubWorld 돋움체(Light/Medium/Bold), Chonburi(로고)
  images/              표지·예시 사진·종이 질감·앱 아이콘
public/                PWA manifest, 홈 화면 아이콘
scripts/pwa.mjs        웹 빌드 후 PWA 태그 추가
```

## 디자인 토큰 요약

| 이름 | 값 | 쓰임 |
| --- | --- | --- |
| 메인 | `#35438B` | 게시판 배경, 버튼, 슬라이더 |
| 블랙(폰트) | `#3F3A33` | 본문 강조 |
| 서브(포인트) | `#C35E32` | 답글 화살표, 작성자 |
| 화이트 | `#FBFBF2` | 스티커 테두리 |
| 회색 / 회색컬러 / 중간회색 | `#959595` / `#F0F0F0` / `#DCDCDC` | 날짜, 입력칸, 구분선 |
| 답글 카드 | `#F7E4DC` | 답글 목록 |
| 멤버(펜) 색 | 예원 `#35438B`, 지수 `#D04648`, 화연 `#3F3A33`, 민지 `#408850` | 스티커·아바타 |

글꼴: 제목·본문은 **KoPubWorld 돋움체**, 로고는 **Chonburi**.

## 참고 사항

- KoPubWorld 돋움체는 앱 용량을 줄이려고 **자주 쓰는 한글 2,350자 + 영문·기호**만 남겨 넣었습니다. 드문 글자는 기기 기본 글꼴로 보일 수 있습니다. (라이선스: `assets/fonts/KoPubWorld-LICENSE.md`)
- 표지·예시 사진은 Figma 화면에서 추출한 이미지입니다. 감정 스티커·아이콘은 Figma를 보고 SVG로 다시 그렸습니다.
- 혼모노 342쪽 외 다른 책 쪽수는 예시 값입니다(`src/data/seed.ts`).
- 기기 안 저장이라 **사용자마다(기기·브라우저마다) 데이터가 따로** 저장됩니다.

## 개발 체크

```bash
npm run typecheck
npm run lint
```
