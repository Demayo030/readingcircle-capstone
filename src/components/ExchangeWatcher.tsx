import { useEffect, useState } from 'react';

import { useChat } from '@/data/chatStore';
import { isCircleAdmin, parseDate, useClub } from '@/data/clubStore';
import { lastRound } from '@/data/seed';
import { useCircles, useMe, useStore } from '@/data/store';
import { showDialog } from './Dialog';

/**
 * 교환일 자동 넘김 (공지사항에서 정한 교환일이 지나면 책이 다음 차례로 넘어간다).
 * - 앱이 켜져 있는 동안 15초마다 확인한다 (시연 때 1~2분 뒤로 교환일을 잡으면 바로 볼 수 있다)
 * - 넘어가면 채팅방에 안내가 붙고, 서클 멤버에게 '교환 완료' 팝업(89:14100)
 * - 관리자는 팝업에서 '교환 취소하기'로 한 회차 되돌릴 수 있다
 */
export function ExchangeWatcher() {
  const me = useMe();
  const circles = useCircles();
  const { nextRound, setRound } = useStore();
  const { schedules, exchanged, markExchanged, seeExchanged, removeExchange } = useClub();
  const { addSystem } = useChat();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 15000);
    return () => clearInterval(t);
  }, []);

  // 교환일이 지난 서클은 다음 회차로
  useEffect(() => {
    const now = Date.now();
    for (const c of circles) {
      if (c.pendingIds?.length) continue;
      const ex = schedules[c.id]?.find((x) => x.round === c.round + 1);
      if (ex && ex.round <= lastRound(c) && parseDate(ex.date, ex.time).getTime() <= now) {
        nextRound(c.id);
        markExchanged(c.id, ex.round);
        addSystem(c.id, `${ex.round}차 교환이 시작됐어요. 책이 시계방향으로 한 칸씩 넘어갔어요.`);
      }
    }
  }, [circles, schedules, tick, nextRound, markExchanged, addSystem]);

  // 아직 확인하지 않은 교환 완료 팝업
  useEffect(() => {
    if (!me) return;
    const c = circles.find((x) => x.memberIds.includes(me) && exchanged[x.id] && !exchanged[x.id].seen.includes(me));
    if (!c) return;
    const { round } = exchanged[c.id];
    const admin = isCircleAdmin(c, me);
    seeExchanged(c.id, me);
    showDialog({
      title: `${round}차 교환이 완료되었어요!`,
      message: admin
        ? `${c.name} · 교환을 취소하고 싶다면 '교환 취소하기'를 선택하거나 '서클 정보 보기' > '취소하기'를 선택해주세요.`
        : `${c.name} · 책이 다음 차례로 넘어갔어요.`,
      actions: [
        { label: '확인', tone: 'primary' },
        ...(admin
          ? [
              {
                label: '교환 취소하기',
                onPress: () => {
                  setRound(c.id, round - 1);
                  removeExchange(c.id, round);
                  addSystem(c.id, `관리자가 ${round}차 교환을 취소했어요. 교환일을 다시 정할 때까지 ${round - 1}차로 읽어요.`);
                },
              },
            ]
          : []),
      ],
    });
  }, [me, circles, exchanged, seeExchanged, setRound, removeExchange, addSystem]);

  return null;
}
