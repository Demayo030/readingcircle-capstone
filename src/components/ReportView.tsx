import type { ReactNode } from 'react';
import { Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { coverImages, images } from '@/data/assets';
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

/** 완료된 교환독서의 봉투 카드: 체크무늬 표지가 봉투에 꽂혀 있다 */
export function Envelope({ ready, s }: { ready: boolean; s: number }) {
  const W = 334 * s;
  const coverW = 291 * s;
  const bodyTop = 170 * s;
  const bodyH = 228 * s;
  return (
    <View style={{ width: W, height: bodyTop + bodyH }}>
      <Image
        source={images.circleCover}
        style={{ position: 'absolute', left: (W - coverW) / 2, top: 0, width: coverW, height: bodyTop + bodyH * 0.6 }}
        resizeMode="cover"
      />
      <View style={[styles.envelope, shadow.cover, { top: bodyTop, width: W, height: bodyH }]}>
        <Svg width={W} height={bodyH} style={StyleSheet.absoluteFill}>
          <Path
            d={`M0 6 L${W / 2} ${bodyH * 0.62} L${W} 6`}
            stroke="rgba(63,58,51,0.12)"
            strokeWidth={1.5}
            fill="rgba(255,255,255,0.55)"
          />
        </Svg>
        <Txt style={[styles.envelopeText, { fontSize: 24 * s, lineHeight: 30 * s }]} color={ready ? '#4B568F' : '#9CA2C2'}>
          {ready ? '리포트\n확인하기' : '리포트\n생성중 ...'}
        </Txt>
      </View>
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
        <MiniEnvelope />
        <Txt style={styles.popupText}>{`'${circle.name}' 독서 리포트가 도착했어요!\n확인하러 가볼까요?`}</Txt>
        <Pressable onPress={onConfirm} style={styles.popupButton} accessibilityRole="button">
          <Txt variant="bodyBold">확인하기</Txt>
        </Pressable>
      </View>
    </View>
  );
}

function MiniEnvelope() {
  return (
    <View style={{ width: 92, height: 100, alignItems: 'center' }}>
      <Image source={images.circleCover} style={{ position: 'absolute', top: 0, width: 60, height: 70 }} resizeMode="cover" />
      <View style={{ position: 'absolute', bottom: 0, width: 92, height: 56, borderRadius: 4, backgroundColor: colors.main, overflow: 'hidden' }}>
        <Svg width={92} height={56}>
          <Path d="M0 2 L46 34 L92 2" stroke="rgba(0,0,0,0.25)" strokeWidth={1.5} fill="none" />
        </Svg>
      </View>
    </View>
  );
}

/**
 * 파일철 (리포트확인3, 1:15318): 베스트북 · 북리포트 · 워스트북 · 베스트리더를 펼쳐 놓았다.
 * 각 요소를 누르면 해당 리포트가 열린다.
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
  books: Book[];
  s: number;
  onBest: () => void;
  onWorst: () => void;
  onBookReport: () => void;
  onBestReader: () => void;
}) {
  const W = 398 * s;
  const H = 330 * s;
  const at = (l: number, t: number, w: number, h: number, rot: number) => ({
    position: 'absolute' as const,
    left: l * s,
    top: t * s,
    width: w * s,
    height: h * s,
    transform: [{ rotate: `${rot}deg` }],
  });
  return (
    <View style={{ width: W, height: H, alignSelf: 'center' }}>
      {/* 파일철 */}
      <View style={[styles.folder, { left: 0, top: 30 * s, width: W, height: 270 * s, borderRadius: 14 * s }]} />
      <View style={[styles.folderTab, { left: -8 * s, top: 110 * s, width: 20 * s, height: 70 * s }]} />
      <View style={[styles.folderTab, { right: -8 * s, top: 110 * s, width: 20 * s, height: 70 * s }]} />
      <View style={[at(26, 52, 346, 232, -2), { backgroundColor: REPORT_COLORS.mint, borderRadius: 4 }]} />

      {/* 북리포트 */}
      <Pressable onPress={onBookReport} style={[at(186, 8, 182, 196, 7), styles.paper]} accessibilityRole="button" accessibilityLabel="북리포트 보기">
        <Txt style={[styles.serif, { fontSize: 15 * s }]} color={colors.ink}>
          BOOK REPORT
        </Txt>
        <View style={{ height: 1, backgroundColor: colors.ink, opacity: 0.4, marginVertical: 5 * s }} />
        <View style={{ flex: 1 }}>
          {books.slice(0, 3).map((b, i) => (
            <Image
              key={b.id}
              source={coverImages[b.cover]}
              style={{
                position: 'absolute',
                left: (8 + i * 40) * s,
                top: (4 + (i % 2) * 34) * s,
                width: 78 * s,
                height: 96 * s,
                borderRadius: 2,
                transform: [{ rotate: `${i % 2 ? 6 : -5}deg` }],
              }}
              resizeMode="cover"
            />
          ))}
        </View>
      </Pressable>

      {/* 베스트북 */}
      <Pressable onPress={onBest} style={at(18, 20, 128, 176, -9)} accessibilityRole="button" accessibilityLabel={`베스트북 ${best.title} 보기`}>
        <Image source={coverImages[best.cover]} style={[{ width: '100%', height: '100%', borderRadius: 3 }, shadow.cover]} resizeMode="cover" />
      </Pressable>
      <Ribbon label="BEST" color={REPORT_COLORS.best} style={at(6, 148, 70, 22, -6)} onPress={onBest} />

      {/* 워스트북 */}
      <Pressable onPress={onWorst} style={at(256, 130, 116, 150, 11)} accessibilityRole="button" accessibilityLabel={`워스트북 ${worst.title} 보기`}>
        <Image source={coverImages[worst.cover]} style={[{ width: '100%', height: '100%', borderRadius: 3 }, shadow.cover]} resizeMode="cover" />
      </Pressable>
      <Ribbon label="WORST" color={REPORT_COLORS.worst} style={at(250, 268, 82, 22, 0)} onPress={onWorst} />

      {/* 베스트리더 티켓 */}
      <Pressable onPress={onBestReader} style={[at(44, 200, 150, 88, -11), styles.ticket]} accessibilityRole="button" accessibilityLabel="베스트리더 보기">
        <Txt style={[styles.serif, { fontSize: 15 * s, lineHeight: 18 * s }]} color={colors.white2}>
          {'Best\nReader'}
        </Txt>
        <View style={{ width: 46 * s, height: 56 * s, alignItems: 'center', justifyContent: 'flex-end' }}>
          <View style={{ width: 22 * s, height: 22 * s, borderRadius: 11 * s, backgroundColor: '#8E8A84' }} />
          <View style={{ width: 40 * s, height: 22 * s, borderTopLeftRadius: 20 * s, borderTopRightRadius: 20 * s, backgroundColor: '#8E8A84', marginTop: 3 * s }} />
        </View>
      </Pressable>
    </View>
  );
}

function Ribbon({ label, color, style, onPress }: { label: string; color: string; style: object; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[style, { backgroundColor: color, alignItems: 'center', justifyContent: 'center' }]} accessibilityElementsHidden>
      <Txt style={styles.ribbonText} color={colors.white2}>
        {label}
      </Txt>
    </Pressable>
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
