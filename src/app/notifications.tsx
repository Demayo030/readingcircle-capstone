import { router } from 'expo-router';
import { Fragment, useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { PullRefresh } from '@/components/PullRefresh';

import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { circleArt } from '@/data/assets';
import { circles } from '@/data/seed';
import { today } from '@/data/store';
import { useNotiList, type Noti } from '@/data/notiList';
import { nameIn, useClub } from '@/data/clubStore';
import { colors } from '@/theme/tokens';

function groupLabel(date: string) {
  const t = today();
  if (date === t) return '오늘';
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const p = (n: number) => String(n).padStart(2, '0');
  if (date === `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`) return '어제';
  return date;
}

function timeLabel(n: Noti) {
  if (!n.ts) return '';
  const diff = Date.now() - n.ts;
  if (diff < 60_000) return '지금';
  const d = new Date(n.ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** 알림창으로 접속 (98:14231) — 내 서클의 새 글과 내 글에 달린 답글을 모아 보여준다 */
export default function Notifications() {
  const { me, list, invites, unseen } = useNotiList();
  const { seeNoti } = useClub();
  // 열었을 때 확인하지 않았던 알림만 파란 하이라이트. 여는 순간 모두 확인 처리(빨간 점 사라짐)
  // 아래로 당겼다 놓으면(새로고침) 하이라이트도 원래 배경으로 돌아간다
  const [fresh, setFresh] = useState(() => new Set(unseen));
  useEffect(() => {
    if (me && unseen.length) seeNoti(me, unseen);
  }, [me, unseen, seeNoti]);

  return (
    <Paper>
      <TopBar
        title="도착한 알림"
        right={
          <Pressable
            onPress={() => router.push('/settings')}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="알림 설정"
          >
            <Icon name="settings" size={24} color={colors.ink} />
          </Pressable>
        }
      />
      <PullRefresh onRefresh={() => setFresh(new Set())} contentContainerStyle={{ paddingTop: 12, paddingBottom: 40 }}>
        {invites.length > 0 && (
          <Txt variant="body" color={colors.gray} style={styles.group}>
            초대
          </Txt>
        )}
        {invites.map((c) => (
          <Pressable
            key={`inv-${c.id}`}
            onPress={() => router.push({ pathname: '/home', params: { invite: c.id } })}
            style={({ pressed }) => [styles.item, fresh.has(`i-${c.id}`) && styles.latest, pressed && { opacity: 0.7 }]}
            accessibilityRole="button"
          >
            <Image source={circleArt(c)} style={styles.thumb} />
            <View style={{ flex: 1, gap: 4 }}>
              <Txt variant="body" color={colors.black}>
                서클 초대장이 도착했어요.
              </Txt>
              <Txt variant="body" color={colors.gray} numberOfLines={1}>
                {`${c.adminId ? nameIn(c.adminId, c.id) : ''}님이 ‘${c.name}' 서클에 초대했어요`}
              </Txt>
            </View>
          </Pressable>
        ))}
        {list.length === 0 && invites.length === 0 && (
          <Txt variant="body" color={colors.gray} style={{ textAlign: 'center', marginTop: 80 }}>
            아직 도착한 알림이 없어요.
          </Txt>
        )}
        {list.map((n, i) => {
          const g = groupLabel(n.date);
          const showGroup = i === 0 || groupLabel(list[i - 1].date) !== g;
          return (
            <Fragment key={n.key}>
              {showGroup && (
                <Txt variant="body" color={colors.gray} style={styles.group}>
                  {g}
                </Txt>
              )}
              <Pressable
                onPress={() =>
                  n.kind === 'chat'
                    ? router.push(`/chat/${n.circleId}`)
                    : n.kind === 'exchange'
                      ? router.push(`/circle/${n.circleId}`)
                      : router.push({ pathname: '/post/[postId]', params: { postId: n.postId, focus: n.replyId ?? 'post' } })
                }
                style={({ pressed }) => [styles.item, fresh.has(n.key) && styles.latest, pressed && { opacity: 0.7 }]}
                accessibilityRole="button"
              >
                {/* 어느 서클 알림인지 서클 표지로 */}
                <Image source={circleArt(circles.find((c) => c.id === n.circleId) ?? {})} style={styles.thumb} />
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={styles.titleRow}>
                    <Txt variant="body" color={colors.black} numberOfLines={1} style={{ flex: 1 }}>
                      {n.title}
                    </Txt>
                    <Txt variant="small" color={colors.ink}>
                      {timeLabel(n)}
                    </Txt>
                  </View>
                  <Txt variant="body" color={colors.gray} numberOfLines={1}>
                    {n.preview}
                  </Txt>
                </View>
              </Pressable>
              {i < list.length - 1 && <View style={styles.line} />}
            </Fragment>
          );
        })}
      </PullRefresh>
    </Paper>
  );
}

const styles = StyleSheet.create({
  group: { marginLeft: 16, marginTop: 10, marginBottom: 2 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 12 },
  // 확인하지 않은 알림 하이라이트 (Figma #BCC5E0 위 흰 70%)
  latest: { backgroundColor: '#E2E6F1' },
  thumb: { width: 56, height: 56, borderRadius: 28 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  line: { height: 1, backgroundColor: colors.grayMid, marginHorizontal: 16 },
});
