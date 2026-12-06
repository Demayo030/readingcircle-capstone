import { router, useLocalSearchParams } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Avatar } from '@/components/AuthParts';
import { Icon } from '@/components/Icon';
import { confirmAsk } from '@/components/notify';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { circleArt, bookCover } from '@/data/assets';
import { useAuth } from '@/data/authStore';
import { useChat } from '@/data/chatStore';
import { inkOn, isCircleAdmin, nameIn, penColor } from '@/data/clubStore';
import { bookById } from '@/data/seed';
import { useCircle, useMe, useStore } from '@/data/store';
import { colors, fonts } from '@/theme/tokens';

/** 서클 정보 보기 (서클 정보 보기 창 2:7088) */
export default function CircleInfo() {
  const { circleId } = useLocalSearchParams<{ circleId: string }>();
  const circle = useCircle(circleId);
  const me = useMe();
  const { profileOf } = useAuth();
  const { setRound } = useStore();
  const { addSystem } = useChat();
  if (!circle) return null;
  const admin = isCircleAdmin(circle, me);
  const books = circle.bookIds.map((id) => bookById(id)).filter((b) => !!b);
  const done = circle.round - 1;

  return (
    <Paper>
      <TopBar title="서클 정보 보기" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 95 - 60, paddingBottom: 40 }}>
        {/* 타이틀 그룹: 표지 띠 + 이름 + 생성일 · 교환 상태 */}
        <View style={styles.banner}>
          <Image source={circleArt(circle)} style={StyleSheet.absoluteFill} resizeMode="cover" />
          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0.3" stopColor="#959494" stopOpacity="0" />
                <Stop offset="1" stopColor="#FBFAFA" stopOpacity="0.85" />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#fade)" />
          </Svg>
          <View style={styles.bannerText}>
            <Txt style={styles.name}>{circle.name}</Txt>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <Txt style={styles.meta}>
                {`생성일: ${circle.date} · ${circle.pendingIds?.length ? '교환 시작 전' : done > 0 ? `${done}차 교환 완료` : '1차 진행 중'}`}
              </Txt>
              {admin && done > 0 && !circle.readingDone && (
                <Pressable
                  onPress={() =>
                    confirmAsk(
                      '가장 최근 교환을 취소할까요?',
                      `${circle.round}차 교환을 취소하고 책을 ${done}차 차례로 되돌려요.`,
                      '교환 취소하기',
                      () => {
                        setRound(circle.id, done);
                        addSystem(circle.id, `관리자가 ${circle.round}차 교환을 취소했어요.`);
                      },
                      'danger',
                    )
                  }
                  hitSlop={8}
                  accessibilityRole="button"
                >
                  <Txt style={[styles.meta, { textDecorationLine: 'underline' }]}>가장 최근에 진행한 교환 취소하기</Txt>
                </Pressable>
              )}
            </View>
          </View>
        </View>

        <View style={styles.line} />
        <View style={styles.sectionHead}>
          <Txt variant="bodyBold" color={colors.black}>
            서클 멤버
          </Txt>
          {admin && (
            <Pressable
              onPress={() => router.push(`/circle/members/${circle.id}`)}
              style={styles.edit}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="멤버 설정하기"
            >
              <Icon name="edit" size={14} color={colors.ink} />
            </Pressable>
          )}
        </View>
        {/* 6명까지 들어가도록 넘치면 옆으로 넘겨 본다 */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.members}>
          {circle.memberIds.map((id) => (
            <View key={id} style={{ alignItems: 'center', gap: 6 }}>
              <Avatar
                id={id}
                size={66}
                ring={false}
                color={circle.pendingIds?.includes(id) ? colors.grayMid : penColor(id, circle.id)}
              >
                {isCircleAdmin(circle, id) &&
                  (profileOf(id).photoUri ? (
                    // 프로필 사진이 있으면 사진 밝기와 상관없이 보이도록 흰 바탕 + 검은 글씨
                    <View style={styles.adminPill}>
                      <Txt style={[styles.adminTag, { color: colors.black, opacity: 1, fontSize: 11 }]}>관리자</Txt>
                    </View>
                  ) : (
                    <Txt style={[styles.adminTag, { color: inkOn(penColor(id, circle.id)), opacity: 0.85 }]}>관리자</Txt>
                  ))}
              </Avatar>
              <Txt style={{ fontFamily: fonts.medium, fontSize: 13.7 }} color={colors.black}>
                {nameIn(id, circle.id)}
              </Txt>
            </View>
          ))}
        </ScrollView>

        <View style={styles.line} />
        <Txt variant="bodyBold" color={colors.black} style={{ marginTop: 14 }}>
          읽고있는 책
        </Txt>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.books}>
          {books.map((b) => (
            <View key={b!.id} style={{ width: 91.6, alignItems: 'center', gap: 4 }}>
              <Image source={bookCover(b!)} style={styles.cover} />
              <Txt style={{ fontFamily: fonts.medium, fontSize: 12, marginTop: 6 }} color={colors.black} numberOfLines={1}>
                {b!.title}
              </Txt>
              <Txt style={{ fontFamily: fonts.medium, fontSize: 10 }} color={colors.gray}>
                {b!.author}
              </Txt>
            </View>
          ))}
          {books.length === 0 && (
            <Txt variant="small" color={colors.gray}>
              아직 정해진 책이 없어요.
            </Txt>
          )}
        </ScrollView>
      </ScrollView>
    </Paper>
  );
}

const styles = StyleSheet.create({
  banner: {
    height: 147,
    borderRadius: 9,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
  },
  bannerText: { paddingHorizontal: 17, paddingBottom: 14, gap: 4 },
  name: { fontFamily: fonts.bold, fontSize: 24, color: colors.ink },
  meta: { fontFamily: fonts.bold, fontSize: 12, color: colors.ink, opacity: 0.6 },
  line: { height: 1, backgroundColor: colors.grayMid, marginTop: 18 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  edit: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 0 },
    elevation: 2,
  },
  members: { flexDirection: 'row', gap: 16.6, marginTop: 16, paddingRight: 8 },
  adminPill: { backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 1 },
  adminTag: { fontFamily: fonts.bold, fontSize: 13.7, color: colors.white, opacity: 0.7 },
  books: { flexDirection: 'row', gap: 14, marginTop: 16, paddingRight: 8 },
  cover: { width: 91.6, height: 128.6 },
});
