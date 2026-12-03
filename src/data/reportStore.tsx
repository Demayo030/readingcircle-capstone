import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { today } from './store';
import type { MemberId } from './types';

/**
 * 교환독서 종료 · 리포트 작성 상태 (리포트 플로우).
 * 댓글 기능의 store.tsx와 겹치지 않도록 따로 저장한다.
 */
const STORAGE_KEY = 'reading-circle/reports';
const VERSION = 1;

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
}

interface ReportData {
  version: number;
  circles: Record<string, CircleReportState>;
}

const empty = (): ReportData => ({ version: VERSION, circles: {} });

interface ReportStore {
  reports: Record<string, CircleReportState>;
  endCircle: (circleId: string) => void;
  submitReport: (circleId: string, memberId: MemberId, report: Omit<MemberReport, 'submittedAt'>) => void;
  resetReports: () => void;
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
        if (saved.version === VERSION) setData(saved);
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
    (circleId, memberId, report) =>
      setData((d) => {
        const cur = d.circles[circleId] ?? { endedAt: today(), byMember: {} };
        return {
          ...d,
          circles: {
            ...d.circles,
            [circleId]: { ...cur, byMember: { ...cur.byMember, [memberId]: { ...report, submittedAt: today() } } },
          },
        };
      }),
    [],
  );

  const resetReports = useCallback(() => setData(empty()), []);

  const value = useMemo(
    () => ({ reports: data.circles, endCircle, submitReport, resetReports }),
    [data.circles, endCircle, submitReport, resetReports],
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
