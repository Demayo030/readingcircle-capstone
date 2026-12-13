import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { pastReports } from './pastCircleSeed';
import { today } from './store';
import type { MemberId } from './types';

/**
 * 교환독서 종료 · 리포트 작성 상태 (리포트 플로우).
 * 댓글 기능의 store.tsx와 겹치지 않도록 따로 저장한다.
 */
const STORAGE_KEY = 'reading-circle/reports';
const VERSION = 2;

export interface BookReview {
  /** 0.5 단위, 0이면 미입력 */
  rating: number;
  text: string;
}

export interface BestReader {
  memberId: MemberId;
  postId: string;
  rating: number;
  comment: string;
}

export interface MemberReport {
  bestBookId: string;
  worstBookId: string;
  reviews: Record<string, BookReview>;
  bestReader: BestReader;
  submittedAt: string;
}

export interface CircleReportState {
  /** 관리자가 '교환독서 종료하기'를 누른 날 */
  endedAt: string;
  byMember: Partial<Record<MemberId, MemberReport>>;
  /** 리포트 도착 팝업을 이미 본 멤버 */
  seen?: MemberId[];
}

interface ReportData {
  version: number;
  circles: Record<string, CircleReportState>;
}

// 완료된 교환독서 예시(책갈피)는 처음부터 리포트가 모두 도착한 상태
const empty = (): ReportData => ({ version: VERSION, circles: { ...pastReports } });

interface ReportStore {
  reports: Record<string, CircleReportState>;
  endCircle: (circleId: string) => void;
  /** fillOthers: 아직 안 쓴 다른 멤버를 채울 예시 리포트 (시연용) */
  submitReport: (
    circleId: string,
    memberId: MemberId,
    report: Omit<MemberReport, 'submittedAt'>,
    fillOthers?: Partial<Record<MemberId, Omit<MemberReport, 'submittedAt'>>>,
  ) => void;
  markSeen: (circleId: string, memberId: MemberId) => void;
  resetReports: () => void;
  /** 서클 해체: 그 서클의 리포트를 지운다 */
  purgeCircle: (circleId: string) => void;
}

const ReportContext = createContext<ReportStore | null>(null);

export function ReportProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ReportData>(empty);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as ReportData;
        if (saved.version === VERSION) setData({ ...saved, circles: { ...pastReports, ...saved.circles } });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [data, ready]);

  const endCircle = useCallback(
    (circleId: string) =>
      setData((d) =>
        d.circles[circleId] ? d : { ...d, circles: { ...d.circles, [circleId]: { endedAt: today(), byMember: {} } } },
      ),
    [],
  );

  const submitReport = useCallback<ReportStore['submitReport']>(
    (circleId, memberId, report, fillOthers) =>
      setData((d) => {
        const cur = d.circles[circleId] ?? { endedAt: today(), byMember: {} };
        const byMember = { ...cur.byMember };
        for (const [id, sample] of Object.entries(fillOthers ?? {}) as [MemberId, Omit<MemberReport, 'submittedAt'>][]) {
          if (id !== memberId && !byMember[id]) byMember[id] = { ...sample, submittedAt: today() };
        }
        byMember[memberId] = { ...report, submittedAt: today() };
        return { ...d, circles: { ...d.circles, [circleId]: { ...cur, byMember } } };
      }),
    [],
  );

  const markSeen = useCallback(
    (circleId: string, memberId: MemberId) =>
      setData((d) => {
        const cur = d.circles[circleId];
        if (!cur || cur.seen?.includes(memberId)) return d;
        return { ...d, circles: { ...d.circles, [circleId]: { ...cur, seen: [...(cur.seen ?? []), memberId] } } };
      }),
    [],
  );

  const resetReports = useCallback(() => setData(empty()), []);
  const purgeCircle = useCallback(
    (circleId: string) =>
      setData((d) => {
        const rest = { ...d.circles };
        delete rest[circleId];
        return { ...d, circles: rest };
      }),
    [],
  );

  const value = useMemo(
    () => ({ reports: data.circles, endCircle, submitReport, markSeen, resetReports, purgeCircle }),
    [data.circles, endCircle, submitReport, markSeen, resetReports, purgeCircle],
  );

  return <ReportContext.Provider value={value}>{children}</ReportContext.Provider>;
}

export function useReports() {
  const r = useContext(ReportContext);
  if (!r) throw new Error('useReports must be used inside ReportProvider');
  return r;
}

/** 이 멤버에게 이 서클이 어떤 상태인지 */
export function circleStatus(reports: Record<string, CircleReportState>, circleId: string, me: MemberId | null) {
  const r = reports[circleId];
  if (!r) return 'active' as const;
  if (me && r.byMember[me]) return 'submitted' as const;
  return 'needsReport' as const;
}

/** 모든 멤버가 리포트를 제출해 독서 리포트가 도착했는지 */
export function reportReady(state: CircleReportState | undefined, memberIds: MemberId[]) {
  return !!state && memberIds.every((id) => state.byMember[id]);
}
