import type { ReactNode } from 'react';
import { Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { circleArt, coverImages } from '@/data/assets';
import { memberById } from '@/data/seed';
import type { Book, Circle } from '@/data/types';
import { colors, fonts, shadow } from '@/theme/tokens';
import { Icon } from './Icon';
import { Txt } from './Txt';

/**
 * 리포트 확인(리포트 플로우 리포트확인1~9) 화면 조각들.
 * 봉투·파일철 일러스트는 Figma(1:15196, 1:15318)를 보고 다시 그렸다.
 */

const serifFont = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, "Times New Roman", serif' });

export const REPORT_COLORS = {
  best: '#4D7F51',
  worst: '#BE4B4D',
  book: '#4A579B',
  cream: '#F7F3E3',
  envelope: '#FBFAF0',
  folder: '#EDB8B5',
  mint: '#D6EADB',
};

/** 멤버 색 동그라미 줄 (첫 번째는 테두리만, Figma 1:15196) */
export function MemberDots({ circle, size = 26, outlineFirst = true }: { circle: Circle; size?: number; outlineFirst?: boolean }) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {circle.memberIds.map((id, i) => (
        <View
          key={id}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            marginLeft: i === 0 ? 0 : -size * 0.3,
            backgroundColor: memberById(id).color,
            borderWidth: 1.5,
            borderColor: outlineFirst && i === 0 ? colors.white2 : 'rgba(251,250,250,0.6)',
          }}
        />
      ))}
    </View>
  );
}

/**
 * 완료된 교환독서의 봉투 카드 (리포트확인2 1:15196, 봉투 335×250).
 * 뒷면(회색, 둥근 18) → 꽂힌 서클 표지(291폭, 아래로 갈수록 그림자) → 앞면 V자 주머니(두 삼각형) → 아래 크림색 그라데이션 → 글자
 */
export function Envelope({ ready, s, circle }: { ready: boolean; s: number; circle: Pick<Circle, 'coverArt'> }) {
  const W = 335 * s;
  const coverW = 291 * s;
  const coverH = 402 * s;
  const backTop = 161 * s;
  const backH = 250 * s;
  const pocketTop = 175 * s;
  const H = 411 * s;
  const ph = H - pocketTop;
  return (
    <View style={{ width: W, height: H }}>
      {/* 봉투 뒷면 */}
      <View style={{ position: 'absolute', left: 0, top: backTop, width: W, height: backH, borderRadius: 18 * s, backgroundColor: '#D9D9D9' }} />
      {/* 꽂힌 표지 + 아래로 어두워지는 그림자 (1:15247, multiply) */}
      <View style={{ position: 'absolute', left: 28 * s, top: 0, width: coverW, height: coverH, overflow: 'hidden' }}>
        <Image source={circleArt(circle)} style={{ width: coverW, height: coverH }} resizeMode="cover" />
        <Svg width={coverW} height={coverH} style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="envShade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0.57" stopColor="#383838" stopOpacity="0" />
              <Stop offset="1" stopColor="#383838" stopOpacity="0.45" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width={coverW} height={coverH} fill="url(#envShade)" />
        </Svg>
      </View>
      {/* 앞면: 왼쪽·오른쪽 삼각형이 겹쳐 V자 주머니 (1:15254, 1:15255) */}
      <Svg width={W} height={ph} style={{ position: 'absolute', left: 0, top: pocketTop }}>
        <Defs>
          <LinearGradient id="envFade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FBFBF2" stopOpacity="0" />
            <Stop offset="0.38" stopColor="#FBFBF2" stopOpacity="1" />
          </LinearGradient>
        </Defs>
        {/* 접힌 선 그림자 */}
        <Path d={`M0 ${2 * s} L${291 * s} ${ph + 2 * s} M${W} ${2 * s} L${44 * s} ${ph + 2 * s}`} stroke="rgba(0,0,0,0.10)" strokeWidth={3 * s} />
        <Path d={`M0 0 L${291 * s} ${ph} L${7 * s} ${ph} Q0 ${ph} 0 ${ph - 7 * s} Z`} fill="#F6F5EC" />
        <Path d={`M${W} 0 L${44 * s} ${ph} L${W - 7 * s} ${ph} Q${W} ${ph} ${W} ${ph - 7 * s} Z`} fill="#FBFBF2" />
        <Rect x="0" y={150 * s} width={W} height={ph - 150 * s} fill="url(#envFade)" />
      </Svg>
      <Txt
        style={{ position: 'absolute', right: 14 * s, top: 332 * s, fontFamily: fonts.bold, fontSize: 24 * s, lineHeight: 31 * s, textAlign: 'right' }}
        color={ready ? colors.main : '#9AA0C4'}
      >
        {ready ? '리포트\n확인하기' : '리포트\n생성중 ...'}
      </Txt>
    </View>
  );
}

/** 리포트 도착 팝업 (리포트확인1, 1:15098) */
export function ArrivalPopup({ circle, onConfirm, onClose }: { circle: Circle; onConfirm: () => void; onClose: () => void }) {
  return (
    <View style={styles.dim}>
      <View style={styles.popup}>
        <Pressable onPress={onClose} hitSlop={12} style={styles.popupClose} accessibilityRole="button" accessibilityLabel="닫기">
          <Icon name="close" size={22} color={colors.black} />
        </Pressable>
        <MiniEnvelope circle={circle} />
        <Txt style={styles.popupText}>{`'${circle.name}' 독서 리포트가 도착했어요!\n확인하러 가볼까요?`}</Txt>
        <Pressable onPress={onConfirm} style={styles.popupButton} accessibilityRole="button">
          <Txt variant="bodyBold">확인하기</Txt>
        </Pressable>
      </View>
    </View>
  );
}

function MiniEnvelope({ circle }: { circle: Pick<Circle, 'coverArt'> }) {
  return (
    <View style={{ width: 92, height: 100, alignItems: 'center' }}>
      <Image source={circleArt(circle)} style={{ position: 'absolute', top: 0, width: 60, height: 70 }} resizeMode="cover" />
      <View style={{ position: 'absolute', bottom: 0, width: 92, height: 56, borderRadius: 4, backgroundColor: colors.main, overflow: 'hidden' }}>
        <Svg width={92} height={56}>
          <Path d="M0 2 L46 34 L92 2" stroke="rgba(0,0,0,0.25)" strokeWidth={1.5} fill="none" />
        </Svg>
      </View>
    </View>
  );
}

const reportArt = {
  folder: require('../../assets/images/report/folder.png'),
  paperGreen: require('../../assets/images/report/paper-green.png'),
  bookReport: require('../../assets/images/report/book-report.png'),
  ribbonBest: require('../../assets/images/report/ribbon-best.png'),
  ribbonWorst: require('../../assets/images/report/ribbon-worst.png'),
  ticket: require('../../assets/images/report/ticket-best-reader.png'),
};

/** 파일철 그림이 시작하는 Figma y 좌표 (이 값을 0으로 놓는다) */
export const FOLDER_TOP = 312;
export const FOLDER_HEIGHT = 300;

/**
 * 파일철 (리포트확인3, 1:15318): 분홍 파일철 위에 베스트북 · 북리포트 · 워스트북 · 베스트리더 티켓.
 * 위치·크기·회전은 Figma 프레임 좌표 그대로(폭 비율만 적용). 각 요소를 누르면 해당 리포트가 열린다.
 */
export function ReportFolder({
  best,
  worst,
  s,
  onBest,
  onWorst,
  onBookReport,
  onBestReader,
}: {
  best: Book;
  worst: Book;
  s: number;
  onBest: () => void;
  onWorst: () => void;
  onBookReport: () => void;
  onBestReader: () => void;
}) {
  /** 회전된 요소: Figma 바깥 상자의 중심에 원래 크기(w, h)로 놓고 rot만큼 돌린다 */
  const rotated = (bx: number, by: number, bw: number, bh: number, w: number, h: number, rot: number) => ({
    position: 'absolute' as const,
    left: (bx + bw / 2 - w / 2) * s,
    top: (by + bh / 2 - h / 2 - FOLDER_TOP) * s,
    width: w * s,
    height: h * s,
    transform: [{ rotate: `${rot}deg` }],
  });
  /** 그림자 여백이 포함된 내보낸 그림: Figma 상자 중심에 그림 크기(w, h)로 */
  const centered = (bx: number, by: number, bw: number, bh: number, w: number, h: number) => ({
    position: 'absolute' as const,
    left: (bx + bw / 2 - w / 2) * s,
    top: (by + bh / 2 - h / 2 - FOLDER_TOP) * s,
    width: w * s,
    height: h * s,
  });

  return (
    <View style={{ width: 430 * s, height: FOLDER_HEIGHT * s, alignSelf: 'center' }}>
      {/* 분홍 파일철 (1:15655, 397.7×247.8 @16,349 / 그림자 여백 포함 414×264) */}
      <Image source={reportArt.folder} style={centered(16, 349.25, 397.7, 247.8, 414, 264)} resizeMode="stretch" />
      {/* 흰 종이 (6:10308, 347×213, -2.92°) */}
      <View style={[rotated(34.81, 357.31, 357.39, 230.38, 347, 213, -2.92), styles.paperWhite]} />
      {/* 연두 종이 (6:10482) */}
      <Image source={reportArt.paperGreen} style={centered(51, 364, 194.57, 238.13, 203, 247)} resizeMode="stretch" />
      {/* 북리포트 묶음 (6:10393) */}
      <Pressable onPress={onBookReport} style={centered(152.24, 315.83, 284.73, 282.63, 282, 286)} accessibilityRole="button" accessibilityLabel="북리포트 보기">
        <Image source={reportArt.bookReport} style={{ width: '100%', height: '100%' }} resizeMode="stretch" />
      </Pressable>
      {/* 베스트북 표지 (6:10291, 102.6×150.9, 23.54°) */}
      <Pressable onPress={onBest} style={rotated(33, 332, 154.29, 179.28, 102.57, 150.86, 23.54)} accessibilityRole="button" accessibilityLabel={`베스트북 ${best.title} 보기`}>
        <View style={[styles.folderCover, { shadowOpacity: 0.37, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } }]}>
          <Image source={coverImages[best.cover]} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        </View>
      </Pressable>
      {/* 워스트북 표지 (6:10305, -16.43°) */}
      <Pressable onPress={onWorst} style={rotated(254, 434, 141.06, 173.71, 102.57, 150.86, -16.43)} accessibilityRole="button" accessibilityLabel={`워스트북 ${worst.title} 보기`}>
        <View style={[styles.folderCover, { shadowOpacity: 0.52, shadowRadius: 6, shadowOffset: { width: 0, height: 1 } }]}>
          <Image source={coverImages[worst.cover]} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        </View>
      </Pressable>
      {/* WORST 리본 (6:10333, 76.3×20.4 / 3x 그림 253×86) */}
      <Pressable onPress={onWorst} style={centered(254.67, 567, 76.29, 20.44, 253 / 3, 86 / 3)} accessibilityElementsHidden>
        <Image source={reportArt.ribbonWorst} style={{ width: '100%', height: '100%' }} resizeMode="stretch" />
      </Pressable>
      {/* BEST 리본 (6:10334, 54.6×25.7 / 3x 그림 188×101) */}
      <Pressable onPress={onBest} style={centered(25, 393, 54.61, 25.67, 188 / 3, 101 / 3)} accessibilityElementsHidden>
        <Image source={reportArt.ribbonBest} style={{ width: '100%', height: '100%' }} resizeMode="stretch" />
      </Pressable>
      {/* 베스트리더 티켓 (6:10382, 136.1×92.9 / 3x 그림 437×307) */}
      <Pressable onPress={onBestReader} style={centered(56, 504, 136.08, 92.95, 437 / 3, 307 / 3)} accessibilityRole="button" accessibilityLabel="베스트리더 보기">
        <Image source={reportArt.ticket} style={{ width: '100%', height: '100%' }} resizeMode="stretch" />
      </Pressable>
    </View>
  );
}

/** 리포트 시트: 색 띠 머리 + 표지 + 크림색 본문 (리포트확인4~8) */
export function ReportSheet({
  color,
  label,
  book,
  onClose,
  s,
  children,
}: {
  color: string;
  label?: string;
  book?: Book;
  onClose: () => void;
  s: number;
  children: ReactNode;
}) {
  return (
    <View style={[styles.sheet, { width: 398 * s }]}>
      <View style={[styles.sheetHead, { backgroundColor: color }]}>
        <View style={{ flex: 1, gap: 4 }}>
          {label && (
            <Txt variant="smallBold" color={colors.white2}>
              {label}
            </Txt>
          )}
          {book && (
            <Txt variant="small" color={colors.white2}>
              {book.title} - {book.author}
            </Txt>
          )}
        </View>
        <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="닫기">
          <Icon name="close" size={24} color={colors.white2} />
        </Pressable>
      </View>
      <View style={[styles.sheetBody, { backgroundColor: color }]}>
        <View style={[styles.cream, { marginTop: book ? 120 * s : 0, paddingTop: book ? 70 * s : 14 }]}>{children}</View>
        {book && (
          <Image
            source={coverImages[book.cover]}
            style={[styles.sheetCover, shadow.cover, { width: 118 * s, height: 172 * s, left: (398 * s - 118 * s) / 2 }]}
            resizeMode="cover"
          />
        )}
      </View>
    </View>
  );
}

/** 시트 안의 흰 카드 */
export function SheetCard({ children, style }: { children: ReactNode; style?: object }) {
  return <View style={[styles.sheetCard, style]}>{children}</View>;
}

/** "다른 리뷰 보러가기 >" 같은 작은 링크 */
export function SmallLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={8} style={{ alignSelf: 'flex-end' }} accessibilityRole="link">
      <Txt variant="caption" color={colors.gray}>
        {label} 〉
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  paperWhite: {
    backgroundColor: '#FBFAFA',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  folderCover: {
    width: '100%',
    height: '100%',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: '#fff',
    shadowColor: '#000',
    elevation: 4,
  },
  envelope: {
    position: 'absolute',
    left: 0,
    borderRadius: 6,
    backgroundColor: REPORT_COLORS.envelope,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: 18,
  },
  envelopeText: { fontFamily: fonts.bold, textAlign: 'right' },
  dim: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  popup: {
    width: '100%',
    borderRadius: 12,
    backgroundColor: colors.white2,
    alignItems: 'center',
    paddingTop: 34,
    paddingBottom: 20,
    paddingHorizontal: 16,
    gap: 18,
  },
  popupClose: { position: 'absolute', top: 14, right: 14 },
  popupText: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 24, textAlign: 'center', color: colors.black },
  popupButton: {
    alignSelf: 'stretch',
    height: 50,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.grayMid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  folder: { position: 'absolute', backgroundColor: REPORT_COLORS.folder },
  folderTab: { position: 'absolute', backgroundColor: REPORT_COLORS.folder, borderRadius: 6 },
  paper: { backgroundColor: '#FFFDF7', padding: 10, borderRadius: 2, ...shadow.cover },
  serif: { fontFamily: serifFont, letterSpacing: 0.5 },
  ticket: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    borderRadius: 6,
    backgroundColor: colors.ink,
    ...shadow.cover,
  },
  ribbonText: { fontFamily: serifFont, fontSize: 11, letterSpacing: 1 },
  sheet: { alignSelf: 'center', borderRadius: 16, overflow: 'hidden' },
  sheetHead: { flexDirection: 'row', alignItems: 'flex-start', paddingHorizontal: 18, paddingTop: 18, paddingBottom: 8 },
  sheetBody: {},
  sheetCover: { position: 'absolute', top: 0 },
  cream: { backgroundColor: REPORT_COLORS.cream, paddingHorizontal: 14, paddingBottom: 18, gap: 12 },
  sheetCard: { backgroundColor: colors.white2, borderRadius: 10, padding: 14, gap: 8, ...shadow.card },
});
