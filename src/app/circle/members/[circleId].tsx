import { useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/AuthParts';
import { Icon } from '@/components/Icon';
import { notify } from '@/components/notify';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { isCircleAdmin, nameIn, penColor } from '@/data/clubStore';
import { bookHeldBy } from '@/data/seed';
import { useCircle } from '@/data/store';
import { colors, fonts } from '@/theme/tokens';

/** 멤버 설정하기 (3:8634, 관리자): 멤버 목록 · 강퇴 · 새 멤버 초대 */
export default function CircleMembers() {
  const { circleId } = useLocalSearchParams<{ circleId: string }>();
  const circle = useCircle(circleId);
  if (!circle) return null;
  const empty = Math.max(0, 5 - circle.memberIds.length);

  return (
    <Paper>
      <TopBar title="멤버 설정하기" />
      <View style={styles.card}>
        {circle.memberIds.map((id) => {
          const b = bookHeldBy(circle, id);
          const pending = circle.pendingIds?.includes(id);
          return (
            <View key={id} style={styles.row}>
              <Avatar id={id} size={53} ring={false} color={pending ? colors.grayMid : penColor(id, circle.id)}>
                {isCircleAdmin(circle, id) && <Txt style={styles.adminTag}>관리자</Txt>}
              </Avatar>
              <View style={{ flex: 1, gap: 4 }}>
                <View style={[styles.chip, { backgroundColor: pending ? colors.gray : penColor(id, circle.id) }]}>
                  <Txt style={styles.chipText} numberOfLines={1}>
                    {nameIn(id, circle.id)}
                  </Txt>
                </View>
                <Txt style={styles.sub}>{pending ? '초대 수락 대기 중' : `읽고 있는 책: ${b?.title ?? '도서 설정 전'}`}</Txt>
              </View>
              {!isCircleAdmin(circle, id) && (
                <Pressable
                  onPress={() => notify('시연 버전에서는 멤버를 내보낼 수 없어요.\n교환 사이클이 4자리로 고정돼 있어요.')}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`${nameIn(id, circle.id)} 강퇴`}
                >
                  <Txt style={styles.kick}>강퇴</Txt>
                </Pressable>
              )}
            </View>
          );
        })}
        {Array.from({ length: Math.min(empty, 1) }).map((_, i) => (
          <Pressable
            key={i}
            onPress={() => notify('시연 버전은 교환 사이클에 맞춰 4명 서클만 지원해요.')}
            style={[styles.row, { borderBottomWidth: 0 }]}
            accessibilityRole="button"
          >
            <View style={styles.plus}>
              <Icon name="plus" size={26} color={colors.gray} strokeWidth={1.6} />
            </View>
            <Txt style={[styles.sub, { fontFamily: fonts.bold }]}>새 멤버 초대하기</Txt>
          </Pressable>
        ))}
      </View>
    </Paper>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 99,
    marginHorizontal: 16,
    paddingHorizontal: 10,
    borderRadius: 9,
    backgroundColor: colors.white2,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    elevation: 3,
  },
  row: { height: 75, flexDirection: 'row', alignItems: 'center', gap: 14, borderBottomWidth: 0.5, borderBottomColor: colors.grayMid, paddingHorizontal: 5 },
  chip: { width: 75, height: 24, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  chipText: { fontFamily: fonts.medium, fontSize: 15, color: colors.white2 },
  sub: { fontFamily: fonts.medium, fontSize: 15, color: colors.gray },
  kick: { fontFamily: fonts.medium, fontSize: 14.6, color: '#FF0004' },
  adminTag: { fontFamily: fonts.bold, fontSize: 13, color: colors.white2, opacity: 0.7 },
  plus: {
    width: 53,
    height: 53,
    borderRadius: 27,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.grayMid,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
