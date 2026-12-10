import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { members } from './seed';
import { useStore } from './store';
import type { Member, MemberId } from './types';

/**
 * 계정·프로필·설정 저장소 (기기 안 저장).
 * 댓글 데이터(store.tsx)와 따로 두어 다른 브랜치의 store/seed 수정과 충돌하지 않게 했다.
 *
 * - 시연 계정 4개(yewon/jisu/hwayeon/minji, 비밀번호 1234)는 항상 있다.
 * - 회원가입하면 새 멤버(u-…)와 계정이 생긴다. 처음에는 서클이 없어 빈 홈 + 튜토리얼에서 시작하고,
 *   '+ 새 서클 만들기'로 다른 멤버를 초대해 교환독서를 시작한다.
 */
const STORAGE_KEY = 'reading-circle/auth';
const AUTH_VERSION = 1;

export const DEMO_PASSWORD = '1234';

export interface Account {
  loginId: string;
  password: string;
  memberId: MemberId;
  /** 시연용 기본 계정 */
  demo?: boolean;
  createdAt: string;
}

export interface Profile {
  name?: string;
  color?: string;
  photoUri?: string;
  bio?: string;
}

export interface Settings {
  /** 전체 알림 */
  push: boolean;
  pushReply: boolean;
  /** 새 게시물 알림: 종류별로 따로 켜고 끈다 */
  pushComment: boolean;
  pushQuestion: boolean;
  pushVote: boolean;
  pushLink: boolean;
  pushExchange: boolean;
  pushChat: boolean;
  /** 모든 그룹(서클)에 같은 설정 적용 */
  applyAll: boolean;
  /** applyAll을 끄면 서클별로 따로 쓰는 값 */
  groups: Record<string, Partial<GroupPush> | undefined>;
}

export type GroupPush = Pick<
  Settings,
  'pushChat' | 'pushComment' | 'pushQuestion' | 'pushVote' | 'pushLink' | 'pushReply' | 'pushExchange'
>;

interface AuthData {
  version: number;
  accounts: Account[];
  /** 회원가입으로 생긴 멤버 */
  members: Member[];
  sessionLoginId: string | null;
  keepLogin: boolean;
  profiles: Partial<Record<MemberId, Profile>>;
  settings: Settings;
  /** 가입 직후 홈 튜토리얼을 보여줄지 */
  tutorialPending: boolean;
}

/** 회원가입 1단계에서 입력한 값 (자리 고르기 전까지 메모리에만) */
export interface SignupDraft {
  loginId: string;
  password: string;
  name: string;
  photoUri?: string;
}

/** 예시 멤버의 원래 이름·색 (프로필 변경을 되돌릴 때 기준) */
const baseMembers = members.map((m) => ({ ...m }));

const demoAccounts = (): Account[] =>
  baseMembers.map((m) => ({ loginId: m.id, password: DEMO_PASSWORD, memberId: m.id, demo: true, createdAt: '2026.08.01' }));

const createAuthData = (): AuthData => ({
  version: AUTH_VERSION,
  accounts: demoAccounts(),
  members: [],
  sessionLoginId: null,
  keepLogin: true,
  profiles: {},
  settings: {
    push: true,
    pushReply: true,
    pushComment: true,
    pushQuestion: true,
    pushVote: true,
    pushLink: true,
    pushExchange: true,
    pushChat: true,
    applyAll: true,
    groups: {},
  },
  tutorialPending: false,
});

/**
 * 프로필 변경(이름·펜 색)을 seed의 members 객체에 반영한다.
 * 기존 화면들은 memberById()로 이름·색을 읽기 때문에 seed.ts를 고치지 않고도 바뀐 값이 보인다.
 */
function applyProfiles(profiles: AuthData['profiles'], extra: Member[] = []) {
  // 가입한 멤버를 seed의 members 배열에 넣어 memberById()로 찾을 수 있게 한다
  for (const x of extra) if (!members.some((m) => m.id === x.id)) members.push({ ...x });
  for (let i = members.length - 1; i >= 0; i--) {
    const id = members[i].id;
    if (!baseMembers.some((b) => b.id === id) && !extra.some((x) => x.id === id)) members.splice(i, 1);
  }
  for (const m of members) {
    const base = baseMembers.find((b) => b.id === m.id) ?? extra.find((x) => x.id === m.id)!;
    const p = profiles[m.id];
    m.name = p?.name || base.name;
    m.color = p?.color || base.color;
  }
}

const todayStr = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`;
};

interface Auth {
  ready: boolean;
  data: AuthData;
  account: Account | null;
  draft: SignupDraft | null;
  /** 실패하면 안내 문구, 성공하면 null */
  signIn: (loginId: string, password: string, keep: boolean) => string | null;
  signInDemo: (memberId: MemberId) => void;
  signOut: () => void;
  isLoginIdTaken: (loginId: string) => boolean;
  setDraft: (d: SignupDraft | null) => void;
  /** 회원가입 완료: 새 멤버·계정을 만들고 로그인 */
  signUp: (d: SignupDraft) => void;
  profileOf: (id: MemberId) => Profile;
  updateProfile: (id: MemberId, patch: Profile) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  /** 서클별 알림 (applyAll이 꺼졌을 때) */
  groupPush: (circleId: string) => GroupPush;
  updateGroup: (circleId: string, patch: Partial<GroupPush>) => void;
  dismissTutorial: () => void;
  changePassword: (current: string, next: string) => string | null;
  /** 가입 계정·프로필·설정을 처음 상태로 */
  resetAuth: () => void;
}

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const store = useStore();
  const [data, setData] = useState<AuthData>(createAuthData);
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<SignupDraft | null>(null);
  const startChecked = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as AuthData;
        if (saved.version === AUTH_VERSION) {
          const base = createAuthData();
          const merged = { ...base, ...saved, settings: { ...base.settings, ...saved.settings } };
          // 나중에 추가된 예시 계정도 로그인할 수 있게 채워 넣는다
          merged.accounts = [
            ...merged.accounts,
            ...base.accounts.filter((a) => !merged.accounts.some((x) => x.loginId === a.loginId)),
          ];
          applyProfiles(merged.profiles, merged.members);
          setData(merged);
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    applyProfiles(data.profiles, data.members);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [data, ready]);

  // 앱을 새로 켰을 때 '로그인 유지'를 끄고 나갔다면 로그아웃 상태로 시작
  useEffect(() => {
    if (!ready || !store.ready || startChecked.current) return;
    startChecked.current = true;
    if (!data.keepLogin && store.data.currentUserId) {
      // 세션 기록은 다음 로그인 때 덮어쓴다
      store.logout();
    }
  }, [ready, store, data.keepLogin]);

  // 프로필 변경이 바로 다음 렌더에 보이도록 members 반영을 상태 갱신과 같이 한다
  const update = useCallback(
    (fn: (d: AuthData) => AuthData) =>
      setData((d) => {
        const next = fn(d);
        if (next.profiles !== d.profiles || next.members !== d.members) applyProfiles(next.profiles, next.members);
        return next;
      }),
    [],
  );

  const auth = useMemo<Auth>(() => {
    const account = data.accounts.find((a) => a.loginId === data.sessionLoginId) ?? null;
    return {
      ready,
      data,
      account,
      draft,
      signIn: (loginId, password, keep) => {
        const id = loginId.trim();
        if (!id) return '아이디를 입력해주세요.';
        if (!password) return '비밀번호를 입력해주세요.';
        const acc = data.accounts.find((a) => a.loginId.toLowerCase() === id.toLowerCase());
        if (!acc || acc.password !== password) return '아이디 또는 비밀번호가 맞지 않아요.';
        update((d) => ({ ...d, sessionLoginId: acc.loginId, keepLogin: keep }));
        store.login(acc.memberId);
        return null;
      },
      signInDemo: (memberId) => {
        update((d) => ({ ...d, sessionLoginId: memberId, keepLogin: true }));
        store.login(memberId);
      },
      signOut: () => {
        update((d) => ({ ...d, sessionLoginId: null, tutorialPending: false }));
        store.logout();
      },
      isLoginIdTaken: (loginId) => data.accounts.some((a) => a.loginId.toLowerCase() === loginId.trim().toLowerCase()),
      setDraft,
      signUp: (draft) => {
        const memberId = `u-${Date.now().toString(36)}`;
        const member: Member = { id: memberId, name: draft.name.trim(), color: '#35438B' };
        const acc: Account = { loginId: draft.loginId.trim(), password: draft.password, memberId, createdAt: todayStr() };
        update((d) => ({
          ...d,
          members: [...d.members, member],
          accounts: [...d.accounts, acc],
          sessionLoginId: acc.loginId,
          keepLogin: true,
          profiles: { ...d.profiles, [memberId]: { name: draft.name.trim(), photoUri: draft.photoUri } },
          tutorialPending: true,
        }));
        setDraft(null);
        store.login(memberId);
      },
      profileOf: (id) => data.profiles[id] ?? {},
      updateProfile: (id, patch) => update((d) => ({ ...d, profiles: { ...d.profiles, [id]: { ...d.profiles[id], ...patch } } })),
      updateSettings: (patch) => update((d) => ({ ...d, settings: { ...d.settings, ...patch } })),
      groupPush: (circleId) => {
        const st = data.settings;
        return {
          pushChat: st.pushChat,
          pushComment: st.pushComment,
          pushQuestion: st.pushQuestion,
          pushVote: st.pushVote,
          pushLink: st.pushLink,
          pushReply: st.pushReply,
          pushExchange: st.pushExchange,
          ...st.groups[circleId],
        };
      },
      updateGroup: (circleId, patch) =>
        update((d) => {
          const st = d.settings;
          const cur = {
            pushChat: st.pushChat,
            pushComment: st.pushComment,
            pushQuestion: st.pushQuestion,
            pushVote: st.pushVote,
            pushLink: st.pushLink,
            pushReply: st.pushReply,
            pushExchange: st.pushExchange,
            ...st.groups[circleId],
          };
          return { ...d, settings: { ...st, groups: { ...st.groups, [circleId]: { ...cur, ...patch } } } };
        }),
      dismissTutorial: () => update((d) => ({ ...d, tutorialPending: false })),
      changePassword: (current, next) => {
        if (!account) return '로그인 정보가 없어요.';
        if (account.password !== current) return '현재 비밀번호가 맞지 않아요.';
        if (next.length < 4) return '새 비밀번호는 4자 이상이어야 해요.';
        update((d) => ({
          ...d,
          accounts: d.accounts.map((a) => (a.loginId === account.loginId ? { ...a, password: next } : a)),
        }));
        return null;
      },
      resetAuth: () => {
        const fresh = createAuthData();
        applyProfiles(fresh.profiles, fresh.members);
        setData(fresh);
        store.logout();
      },
    };
  }, [data, draft, ready, store, update]);

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const a = useContext(AuthContext);
  if (!a) throw new Error('useAuth must be used inside AuthProvider');
  return a;
}
