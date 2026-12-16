import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { redeemInvite, type InviteResult } from '@/features/invite/redeem';
import type { SetupAnswers } from '@/features/onboarding/setup';
import { isFinished, reduceRun, startRun, type RunAction } from '@/features/session/machine';
import {
  clearMember,
  emptyMemberData,
  loadMember,
  loadMemberData,
  localDay,
  saveMember,
  saveMemberData,
  type CheckInAnswer,
  type Member,
  type MemberData,
} from '@/features/session/store';
import {
  attemptSync,
  completionFromRun,
  FakeRemote,
  setSyncState,
  upsertCompletion,
} from '@/features/session/sync';

interface AppState {
  ready: boolean;
  member: Member | null;
  data: MemberData;
  /** Demo control: pretend the device has no connection. */
  simulateOffline: boolean;
  setSimulateOffline: (value: boolean) => void;
  claimInvite: (code: string) => Promise<InviteResult>;
  signOut: () => Promise<void>;
  beginSession: (sessionId: string) => void;
  dispatchRun: (action: RunAction) => void;
  discardRun: () => void;
  saveRecap: () => Promise<void>;
  recordCheckIn: (answer: CheckInAnswer) => void;
  saveSetup: (patch: Partial<SetupAnswers>) => void;
}

const Context = createContext<AppState | null>(null);
const remote = new FakeRemote();

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [member, setMember] = useState<Member | null>(null);
  const [data, setData] = useState<MemberData>(emptyMemberData);
  const [simulateOffline, setSimulateOfflineState] = useState(false);
  const memberRef = useRef<Member | null>(null);
  const dataRef = useRef<MemberData>(emptyMemberData);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const stored = await loadMember();
      const storedData = stored ? await loadMemberData(stored.memberId) : emptyMemberData;
      if (cancelled) return;
      memberRef.current = stored;
      dataRef.current = storedData;
      setMember(stored);
      setData(storedData);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  /** Apply a change synchronously to the ref so rapid taps see the latest state. */
  const update = useCallback((change: (current: MemberData) => MemberData) => {
    const next = change(dataRef.current);
    if (next === dataRef.current) return;
    dataRef.current = next;
    setData(next);
    const current = memberRef.current;
    if (current) void saveMemberData(current.memberId, next);
  }, []);

  const setSimulateOffline = useCallback((value: boolean) => {
    remote.online = !value;
    setSimulateOfflineState(value);
  }, []);

  const claimInvite = useCallback(async (code: string) => {
    const result = redeemInvite(code, Date.now());
    if (result.status === 'valid') {
      const next: Member = { memberId: result.memberId, displayName: result.displayName };
      const nextData = await loadMemberData(next.memberId);
      await saveMember(next);
      memberRef.current = next;
      dataRef.current = nextData;
      setMember(next);
      setData(nextData);
    }
    return result;
  }, []);

  const signOut = useCallback(async () => {
    const current = memberRef.current;
    if (current) await clearMember(current.memberId);
    memberRef.current = null;
    dataRef.current = emptyMemberData;
    setMember(null);
    setData(emptyMemberData);
  }, []);

  const beginSession = useCallback(
    (sessionId: string) => {
      update((current) => {
        if (current.run && !isFinished(current.run) && current.run.sessionId === sessionId) {
          return current; // resume the run already in progress
        }
        const now = Date.now();
        const runId = `run-${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
        return {
          ...current,
          run: startRun(sessionId, runId, now, { preferNoEquipment: current.setup.hasMudgar === false }),
        };
      });
    },
    [update],
  );

  const dispatchRun = useCallback(
    (action: RunAction) => {
      update((current) => {
        if (!current.run) return current;
        const run = reduceRun(current.run, action);
        return run === current.run ? current : { ...current, run };
      });
    },
    [update],
  );

  const discardRun = useCallback(() => {
    update((current) => (current.run ? { ...current, run: null } : current));
  }, [update]);

  const saveRecap = useCallback(async () => {
    const run = dataRef.current.run;
    const existing = run ? undefined : dataRef.current.completions.find((c) => c.syncState !== 'synced');
    const record = run && isFinished(run) ? completionFromRun(run) : existing;
    if (!record) return;
    update((current) => ({
      ...current,
      run: current.run?.runId === record.id ? null : current.run,
      completions: upsertCompletion(current.completions, { ...record, syncState: 'syncing' }),
    }));
    const outcome = await attemptSync(record, remote.send);
    update((current) => ({
      ...current,
      completions: setSyncState(current.completions, record.id, outcome),
    }));
  }, [update]);

  const recordCheckIn = useCallback(
    (answer: CheckInAnswer) => {
      update((current) => ({ ...current, checkIn: { day: localDay(Date.now()), answer } }));
    },
    [update],
  );

  const saveSetup = useCallback(
    (patch: Partial<SetupAnswers>) => {
      update((current) => ({ ...current, setup: { ...current.setup, ...patch } }));
    },
    [update],
  );

  const value = useMemo<AppState>(
    () => ({
      ready,
      member,
      data,
      simulateOffline,
      setSimulateOffline,
      claimInvite,
      signOut,
      beginSession,
      dispatchRun,
      discardRun,
      saveRecap,
      recordCheckIn,
      saveSetup,
    }),
    [
      ready,
      member,
      data,
      simulateOffline,
      setSimulateOffline,
      claimInvite,
      signOut,
      beginSession,
      dispatchRun,
      discardRun,
      saveRecap,
      recordCheckIn,
      saveSetup,
    ],
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAppState(): AppState {
  const value = useContext(Context);
  if (!value) throw new Error('useAppState must be used inside AppStateProvider');
  return value;
}
