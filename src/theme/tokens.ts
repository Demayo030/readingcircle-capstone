/**
 * Reading Circle 디자인 토큰
 * 출처: Figma "디자인시스템" 섹션(53:6830) 및 홈/게시판/댓글 화면의 스타일 변수.
 * Figma 기준 프레임 폭은 430이며, 화면 크기에 맞춰 `useScale()`로 비례 조정한다.
 */

export const DESIGN_WIDTH = 430;

export const colors = {
  /** 메인 */
  main: '#35438B',
  /** 투표 선택 항목 */
  mainLight: '#44539F',
  /** 화이트 (스티커 테두리, 하단 시트 글자) */
  white: '#FBFBF2',
  /** 흰색2 / 하양 (상단바, 하단 패널 배경) */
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
  /** 중간회색컬러 — 구분선, 비활성 '다음' */
  grayMid: '#DCDCDC',
  /** 프로필 자리 회색 */
  grayAvatar: '#D9D9D9',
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
  /** 빨강 (교환독서 종료하기 등, Figma 스타일 '빨강') */
  red: '#BE4B4D',
  /** 필수 입력 표시(*) — 앱 전체 같은 빨강 */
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
  title: { fontFamily: fonts.bold, fontSize: 24 },
  header: { fontFamily: fonts.medium, fontSize: 20 },
  headerBold: { fontFamily: fonts.bold, fontSize: 20 },
  body: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 24 },
  bodyBold: { fontFamily: fonts.bold, fontSize: 16 },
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
