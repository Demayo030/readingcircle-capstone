/**
 * Reading Circle 디자인 토큰 (Figma '디자인 시스템 (앱 기준)' 01 색상 13가지와 같다)
 * 출처: Figma "디자인시스템" 섹션(53:6830) 및 홈/게시판/댓글 화면의 스타일 변수.
 * Figma 기준 프레임 폭은 430이며, 화면 크기에 맞춰 `useScale()`로 비례 조정한다.
 */

export const DESIGN_WIDTH = 430;

export const colors = {
  /** 메인 네이비 — 버튼, 상단바, 토글·선택 표시(투표 선택 포함) */
  main: '#35438B',
  /** 하양 — 카드·팝업·상단바 배경, 네이비 위 글자, 스티커 테두리 */
  white2: '#FBFAFA',
  /** 블랙(폰트) */
  ink: '#3F3A33',
  black: '#000000',
  /** 서브(포인트) — 작성자 표시, 답글 화살표 */
  point: '#C35E32',
  /** 회색 — 날짜, 플레이스홀더 */
  gray: '#959595',
  /** 회색컬러 — 입력칸, 투표 항목 배경 */
  grayLight: '#F0F0F0',
  /** 중간회색 — 구분선, 테두리, 비활성 버튼, 꺼진 토글, 프로필 자리 */
  grayMid: '#DCDCDC',
  /** 답글 카드 배경 */
  replyBg: '#F7E4DC',
  /** 다시 투표하기 버튼 */
  dark: '#424242',
  /** 종이 배경 */
  paper: '#FBFAF8',
  /** 책 페이지 줄 */
  pageLine: 'rgba(63, 58, 51, 0.13)',
  /** 교환독서 사이클 링 */
  ring: 'rgba(53, 67, 139, 0.18)',
  /** 빨강 — 필수(*) 표시, 알림 빨간 점, 교환독서 종료·서클 해체 등 경고 */
  required: '#E5484D',
  /** PC에서 폰 프레임 바깥 배경 */
  desktopBg: '#E7E5DF',
} as const;

/** 펜 색상 팔레트 = 멤버 색상 */
export const penColors = {
  navy: '#35438B',
  red: '#BE4B4D',
  charcoal: '#3F3A33',
  green: '#4D7F51',
} as const;

export const fonts = {
  light: 'KoPubWorldDotum-Light',
  medium: 'KoPubWorldDotum-Medium',
  bold: 'KoPubWorldDotum-Bold',
  logo: 'Chonburi',
} as const;

/** 타이포 스케일 (Figma px 기준) */
export const type = {
  logo: { fontFamily: fonts.logo, fontSize: 32, lineHeight: 40 },
  // 여러 줄로 넘어가도 답답하지 않게 줄 간격을 1.4배 이상으로
  title: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 34 },
  header: { fontFamily: fonts.medium, fontSize: 20, lineHeight: 28 },
  headerBold: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 28 },
  body: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 24 },
  bodyBold: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 24 },
  small: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20 },
  smallBold: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.medium, fontSize: 12 },
  captionBold: { fontFamily: fonts.bold, fontSize: 12 },
  light15: { fontFamily: fonts.light, fontSize: 15 },
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  /** 화면 좌우 여백 */
  screen: 16,
} as const;

export const radius = {
  chip: 4,
  option: 7,
  sticker: 8,
  photo: 10,
  card: 15,
  input: 27,
  sheet: 30,
  pill: 999,
} as const;

export const shadow = {
  sticker: {
    shadowColor: '#000',
    shadowOpacity: 0.29,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 0 },
    elevation: 2,
  },
  cover: {
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 4, height: 6 },
    elevation: 6,
  },
  fab: {
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
  },
  panel: {
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -4 },
    elevation: 8,
  },
  card: {
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 1.75,
    shadowOffset: { width: 0, height: 0 },
    elevation: 1,
  },
} as const;
