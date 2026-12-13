import type { ReactNode } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { circleArt, bookCover } from '@/data/assets';
import { useMe } from '@/data/store';
import { Avatar } from './AuthParts';
import type { Book, Circle } from '@/data/types';
import { colors, fonts, shadow } from '@/theme/tokens';
import { useScale } from './Frame';
import { DismissLayer, POPUP } from './Dialog';
import { Icon } from './Icon';
import { Txt } from './Txt';

/**
 * 리포트 확인(리포트 플로우 리포트확인1~9) 화면 조각들.
 * 봉투·파일철 일러스트는 Figma(1:15196, 1:15318)를 보고 다시 그렸다.
 */

const serifFont = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, "Times New Roman", serif' });

export const REPORT_COLORS = {
  best: '#4D7F51',
  // 너무 쨍하지 않게 멤버 '지수' 펜 색과 같은 붉은색
  worst: '#BE4B4D',
  book: '#4A579B',
  cream: '#F7F3E3',
  envelope: '#FBFAF0',
  folder: '#EDB8B5',
  mint: '#D6EADB',
};

/** 멤버 프로필 사진 줄 — 내 프로필이 맨 앞(왼쪽, 가장 위)에 온다 */
export function MemberDots({ circle, size = 26 }: { circle: Circle; size?: number; outlineFirst?: boolean }) {
  const me = useMe();
  const order = me && circle.memberIds.includes(me) ? [me, ...circle.memberIds.filter((x) => x !== me)] : circle.memberIds;
  return (
    <View style={{ flexDirection: 'row' }}>
      {order.map((id, i) => (
        <View key={id} style={{ marginLeft: i === 0 ? 0 : -size * 0.3, zIndex: order.length - i }}>
          <Avatar id={id} size={size} ring border={1.5} color={colors.white2} />
        </View>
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
      <View
        style={{
          position: 'absolute',
          left: 0,
          top: backTop,
          width: W,
          height: backH,
          borderRadius: 18 * s,
          backgroundColor: '#DCDCDC',
        }}
      />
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
            <Stop offset="0" stopColor="#FBFAFA" stopOpacity="0" />
            <Stop offset="0.38" stopColor="#FBFAFA" stopOpacity="1" />
          </LinearGradient>
        </Defs>
        {/* 접힌 선 그림자 */}
        <Path
          d={`M0 ${2 * s} L${291 * s} ${ph + 2 * s} M${W} ${2 * s} L${44 * s} ${ph + 2 * s}`}
          stroke="rgba(0,0,0,0.10)"
          strokeWidth={3 * s}
        />
        <Path d={`M0 0 L${291 * s} ${ph} L${7 * s} ${ph} Q0 ${ph} 0 ${ph - 7 * s} Z`} fill="#F6F5EC" />
        <Path d={`M${W} 0 L${44 * s} ${ph} L${W - 7 * s} ${ph} Q${W} ${ph} ${W} ${ph - 7 * s} Z`} fill="#FBFAFA" />
        <Rect x="0" y={150 * s} width={W} height={ph - 150 * s} fill="url(#envFade)" />
      </Svg>
      <Txt
        style={{
          position: 'absolute',
          right: 14 * s,
          top: 332 * s,
          fontFamily: fonts.bold,
          fontSize: 24,
          lineHeight: 31,
          textAlign: 'right',
        }}
        color={ready ? colors.main : '#9AA0C4'}
      >
        {ready ? '리포트\n확인하기' : '리포트\n생성중 ...'}
      </Txt>
    </View>
  );
}

/**
 * 리포트 도착 팝업 (리포트확인1, 1:15098)
 * 바탕 rgba(0,0,0,.4) · 카드 398×304, #FBFAFA, 모서리 10, 그림자 0 0 13 rgba(0,0,0,.33)
 * 오른쪽 위 X(16) · 봉투(90×68, 위 39) · 문구 Bold 16(위 171) · '확인하기' 버튼 361×50(위 228)
 */
export function ArrivalPopup({ circle, onConfirm, onClose }: { circle: Circle; onConfirm: () => void; onClose: () => void }) {
  return (
    <LetterPopup
      circle={circle}
      text={`'${circle.name}' 독서 리포트가 도착했어요!\n확인하러 가볼까요?`}
      button="확인하기"
      onConfirm={onConfirm}
      onClose={onClose}
    />
  );
}

/**
 * 봉투 팝업 공통 틀 (리포트 도착 · 서클 초대): 오른쪽 위 X, 서클 표지가 꽂힌 봉투, 문구 두 줄, 버튼 하나.
 * 바깥을 눌러도 닫힌다.
 */
export function LetterPopup({
  circle,
  text,
  button,
  onConfirm,
  onClose,
  zIndex,
}: {
  circle: Pick<Circle, 'coverArt'>;
  text: string;
  button: string;
  onConfirm: () => void;
  onClose: () => void;
  zIndex?: number;
}) {
  const s = useScale();
  return (
    <View style={[styles.dim, zIndex ? { zIndex } : null]}>
      <DismissLayer onPress={onClose} />
      <View style={[styles.popup, { width: 398 * s, height: 304 * s }]}>
        <View style={{ position: 'absolute', top: 39 * s, left: 0, right: 0, alignItems: 'center' }}>
          <MiniEnvelope circle={circle} s={s} />
        </View>
        <Txt style={[styles.popupText, { position: 'absolute', top: 171 * s, left: 0, right: 0 }]}>{text}</Txt>
        <Pressable
          onPress={onConfirm}
          style={({ pressed }) => [
            styles.popupButton,
            { top: 228 * s, width: 361 * s, height: 50 * s, left: 17 * s },
            pressed && { opacity: 0.8 },
          ]}
          accessibilityRole="button"
        >
          <Txt style={POPUP.button}>{button}</Txt>
        </Pressable>
        <Pressable
          onPress={onClose}
          hitSlop={12}
          style={{ position: 'absolute', top: 16 * s, right: 16 * s }}
          accessibilityRole="button"
          accessibilityLabel="팝업 닫기"
        >
          <Icon name="close" size={24} color={colors.gray} />
        </Pressable>
      </View>
    </View>
  );
}

/** 팝업 속 작은 봉투 (1:15185): 짙은 뒷면 → 꽂힌 서클 표지(아래로 어두워짐) → V자로 파인 남색 앞면 */
function MiniEnvelope({ circle, s }: { circle: Pick<Circle, 'coverArt'>; s: number }) {
  const W = 90.4 * s;
  const H = 108.5 * s; // 표지 윗선 ~ 봉투 아랫선
  const backTop = 43.4 * s;
  const frontTop = 47.2 * s;
  const fh = H - frontTop;
  const r = 4.86 * s;
  const coverW = 78.5 * s;
  return (
    <View style={{ width: W, height: H }}>
      <View
        style={{
          position: 'absolute',
          top: backTop,
          left: 0,
          width: W,
          height: H - backTop,
          borderRadius: r,
          backgroundColor: '#212748',
          shadowColor: '#000',
          shadowOpacity: 0.34,
          shadowRadius: 1,
          shadowOffset: { width: 0, height: 0 },
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: (W - coverW) / 2,
          width: coverW,
          height: H - 4 * s,
          overflow: 'hidden',
          borderTopLeftRadius: 2 * s,
          borderTopRightRadius: 2 * s,
        }}
      >
        <Image source={circleArt(circle)} style={{ width: coverW, height: coverW * 1.78 }} resizeMode="cover" />
        <Svg width={coverW} height={H} style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="miniShade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0.45" stopColor="#000" stopOpacity="0" />
              <Stop offset="1" stopColor="#000" stopOpacity="0.5" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width={coverW} height={H} fill="url(#miniShade)" />
        </Svg>
      </View>
      <Svg width={W} height={fh} style={{ position: 'absolute', top: frontTop, left: 0 }}>
        <Path
          d={`M0 0 L${W / 2} ${fh * 0.55} L${W} 0 L${W} ${fh - r} Q${W} ${fh} ${W - r} ${fh} L${r} ${fh} Q0 ${fh} 0 ${fh - r} Z`}
          fill={colors.main}
        />
      </Svg>
    </View>
  );
}

const reportArt = {
  folder: require('../../assets/images/report/folder.png'),
  paperGreen: require('../../assets/images/report/paper-green.png'),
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
  books,
  s,
  onBest,
  onWorst,
  onBookReport,
  onBestReader,
}: {
  best: Book;
  worst: Book;
  /** 이 서클에서 함께 읽은 책들 (북리포트 표지 띠에 들어간다) */
  books: Book[];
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
      <Pressable
        onPress={onBookReport}
        style={centered(152.24, 315.83, 284.73, 282.63, 282, 286)}
        accessibilityRole="button"
        accessibilityLabel="북리포트 보기"
      >
        <BookReportBundle books={books} s={s} />
      </Pressable>
      {/* 베스트북 표지 (6:10291, 102.6×150.9, 23.54°) */}
      <Pressable
        onPress={onBest}
        style={rotated(33, 332, 154.29, 179.28, 102.57, 150.86, 23.54)}
        accessibilityRole="button"
        accessibilityLabel={`베스트북 ${best.title} 보기`}
      >
        <View style={[styles.folderCover, { shadowOpacity: 0.37, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } }]}>
          <Image source={bookCover(best)} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        </View>
      </Pressable>
      {/* 워스트북 표지 (6:10305, -16.43°) */}
      <Pressable
        onPress={onWorst}
        style={rotated(254, 434, 141.06, 173.71, 102.57, 150.86, -16.43)}
        accessibilityRole="button"
        accessibilityLabel={`워스트북 ${worst.title} 보기`}
      >
        <View style={[styles.folderCover, { shadowOpacity: 0.52, shadowRadius: 6, shadowOffset: { width: 0, height: 1 } }]}>
          <Image source={bookCover(worst)} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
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
      <Pressable
        onPress={onBestReader}
        style={centered(56, 504, 136.08, 92.95, 437 / 3, 307 / 3)}
        accessibilityRole="button"
        accessibilityLabel="베스트리더 보기"
      >
        <Image source={reportArt.ticket} style={{ width: '100%', height: '100%' }} resizeMode="stretch" />
      </Pressable>
    </View>
  );
}

/**
 * 북리포트 묶음 (6:10393, 282×286): 기울어진 'BOOK REPORT' 종이 + 그 위에 얹힌 하늘색·베이지 종이.
 * 종이 안의 표지 띠는 이 서클에서 함께 읽은 책 표지로 채운다 (Figma 북리포트 표지 양식, 735×946 기준).
 */
function BookReportBundle({ books, s }: { books: Book[]; s: number }) {
  // 종이: 묶음 그림 안에서 중심 (119, 140), 175×222, 시계 방향 15.3°
  const W = 175;
  const H = 222;
  const k = W / 735; // 양식(735×946) → 종이
  const strips = books.slice(0, 6);
  const top = 170 * k;
  const bottom = (707 + 158) * k;
  const gap = 5.5;
  const stripH = strips.length ? (bottom - top - gap * (strips.length - 1)) / strips.length : 0;
  const box = (cx: number, cy: number, w: number, h: number, rot: number) => ({
    position: 'absolute' as const,
    left: (cx - w / 2) * s,
    top: (cy - h / 2) * s,
    width: w * s,
    height: h * s,
    transform: [{ rotate: `${rot}deg` }],
  });
  return (
    <View style={{ width: '100%', height: '100%' }} pointerEvents="none">
      <View style={[box(119.1, 140.2, W, H, 15.3), styles.reportPaper, { padding: 3.5 * s }]}>
        <View style={[styles.reportPaperInner]}>
          <Txt
            style={{
              position: 'absolute',
              left: 68 * k * s - 3.5 * s,
              top: 78 * k * s - 3.5 * s,
              fontFamily: serifFont,
              fontSize: 50 * k * s,
              lineHeight: 60 * k * s,
              letterSpacing: 0.4 * s,
            }}
            color={colors.ink}
          >
            BOOK REPORT
          </Txt>
          {strips.map((b, i) => (
            <View
              key={b.id}
              style={[
                styles.reportStrip,
                {
                  left: 68 * k * s - 3.5 * s,
                  top: (top + i * (stripH + gap)) * s - 3.5 * s,
                  width: 602 * k * s,
                  height: stripH * s,
                  borderWidth: 1.2 * s,
                },
              ]}
            >
              <Image source={bookCover(b)} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
            </View>
          ))}
        </View>
      </View>
      {/* 베이지 종이 (뒤) + 하늘색 종이 (앞) */}
      <View style={[box(225, 152, 62, 52, 2.4), styles.reportBeige]} />
      <View style={[box(182.1, 197.75, 97.2, 117.8, -3.8), styles.reportBlue]} />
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
  width,
  maxHeight,
  onArchive,
  children,
}: {
  color: string;
  label?: string;
  book?: Book;
  /** 주면 표지 위에 '북아카이브로 이동' 버튼 */
  onArchive?: () => void;
  onClose: () => void;
  s: number;
  /** 기본 398 (책리포트 넘기기에서는 양옆 책이 보이도록 좁게) */
  width?: number;
  /** 주면 카드 전체 높이를 이만큼으로 묶고, 넘치는 내용은 카드 안에서 스크롤한다 (머리줄은 고정) */
  maxHeight?: number;
  children: ReactNode;
}) {
  const w = width ?? 398 * s;
  const Body = maxHeight ? ScrollView : View;
  return (
    <View style={[styles.sheet, { width: w }, maxHeight ? { maxHeight } : null]}>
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
        {/* 리포트 카드 오른쪽 위 X로 닫기 (바깥을 눌러도 닫힌다) */}
        <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="리포트 닫기">
          <Icon name="close" size={24} color={colors.white2} />
        </Pressable>
      </View>
      {/* 높이를 묶을 때만 카드 안에서 스크롤. 아니면 일반 View로 두어야 바깥 세로 스크롤·가로 넘기기가 막히지 않는다
          (react-native-web은 scrollEnabled=false인 ScrollView에 touch-action: none을 걸어 터치 스크롤을 모두 막는다) */}
      <Body
        style={{ backgroundColor: color, flexGrow: 0 }}
        {...(maxHeight ? { showsVerticalScrollIndicator: false, bounces: false } : null)}
      >
        <View style={[styles.cream, { marginTop: book ? 120 * s : 0, paddingTop: book ? 70 * s : 14 }]}>{children}</View>
        {/* 리포트 카드는 오른쪽 위 X로만 닫는다 (아래 '닫기' 없음) */}
        <View style={{ height: 14 * s }} />
        {book && (
          <Image
            source={bookCover(book)}
            style={[styles.sheetCover, shadow.cover, { width: 118 * s, height: 172 * s, left: (w - 118 * s) / 2 }]}
            resizeMode="cover"
          />
        )}
        {book && onArchive && (
          <Pressable
            onPress={onArchive}
            style={({ pressed }) => [styles.archiveBtn, { top: 172 * s - 42, left: (w - 132) / 2 }, pressed && { opacity: 0.8 }]}
            accessibilityRole="button"
            accessibilityLabel={`${book.title} 북아카이브로 이동`}
          >
            <Txt variant="captionBold" color={color}>
              북아카이브로 이동
            </Txt>
            <Icon name="chevron-right" size={14} color={color} strokeWidth={2.2} />
          </Pressable>
        )}
      </Body>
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
  archiveBtn: {
    position: 'absolute',
    width: 132,
    height: 30,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  reportPaper: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  },
  reportPaperInner: { flex: 1, backgroundColor: '#F8F2E4', overflow: 'hidden' },
  reportStrip: { position: 'absolute', borderColor: '#FFFFFF', backgroundColor: colors.grayLight, overflow: 'hidden' },
  reportBeige: {
    backgroundColor: '#E8DFCC',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
  reportBlue: {
    backgroundColor: '#D7E5E9',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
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
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: POPUP.dim,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  popup: { borderRadius: POPUP.radius, backgroundColor: colors.white2, ...POPUP.shadow },
  // 그림 아래 안내 문구 (가운데, 초대 팝업과 같은 크기)
  popupText: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 24, textAlign: 'center', color: colors.black },
  popupButton: {
    position: 'absolute',
    borderRadius: 10,
    backgroundColor: colors.white2,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 0 },
    elevation: 2,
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
