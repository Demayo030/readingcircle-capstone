import { useEffect, useState } from 'react';

import { useChat } from '@/data/chatStore';
import { parseDate, useClub } from '@/data/clubStore';
import { lastRound } from '@/data/seed';
import { useCircles, useStore } from '@/data/store';

/**
 * 교환일 자동 넘김 (공지사항에서 정한 교환일이 지나면 책이 다음 차례로 넘어간다).
 * - 앱이 켜져 있는 동안 15초마다 확인한다 (시연 때 1~2분 뒤로 교환일을 잡으면 바로 볼 수 있다)
 * - 넘어가면 채팅방에 안내가 붙고, 멤버 홈 표지에 빨간 점 + 알림창에 '교환 완료' 알림
 * - 서클 홈에 들어가면 '교환 완료' 팝업(89:14100), 관리자는 '교환 취소하기'로 한 회차 되돌릴 수 있다
 */
export function ExchangeWatcher() {
  const circles = useCircles();
  const { nextRound } = useStore();
  const { schedules, markExchanged } = useClub();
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
        addSystem(c.id, `${ex.round}차 교환이 시작됐어요. 도서가 시계방향으로 한 칸씩 넘어갔어요.`);
      }
    }
  }, [circles, schedules, tick, nextRound, markExchanged, addSystem]);

  // 교환 완료 팝업은 해당 서클 홈에 들어갔을 때 띄운다 (circle/[circleId].tsx). 그 전에는 표지 빨간 점 + 알림창으로 알린다

  return null;
}
