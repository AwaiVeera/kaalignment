import { nextSetKey, reduceRun, startRun, type SessionRun } from '@/features/session/machine';
import {
  attemptSync,
  completedSessionIds,
  completionFromRun,
  FakeRemote,
  hasUnsynced,
  setSyncState,
  upsertCompletion,
  type Completion,
} from '@/features/session/sync';

function finishedRun(): SessionRun {
  let run = startRun('s1-arrive', 'run-1', 0);
  while (run.phase === 'active') {
    run = reduceRun(run, { type: 'logSet', key: nextSetKey(run), now: 1_000 });
  }
  return run;
}

describe('completion sync', () => {
  test('a finished run becomes one completed record', () => {
    const record = completionFromRun(finishedRun());
    expect(record.outcome).toBe('completed');
    expect(record.setsCompleted).toBe(record.setsPlanned);
    expect(record.syncState).toBe('local-complete');
  });

  test('a stopped run is partial and does not count as completed', () => {
    let run = startRun('s1-arrive', 'run-2', 0);
    run = reduceRun(run, { type: 'logSet', key: nextSetKey(run), now: 1 });
    run = reduceRun(run, { type: 'stop', now: 2 });
    const record = completionFromRun(run);
    expect(record.outcome).toBe('partial');
    expect(completedSessionIds([record])).toEqual([]);
  });

  test('a run that has not ended cannot be recorded', () => {
    expect(() => completionFromRun(startRun('s1-arrive', 'run-3', 0))).toThrow();
  });

  test('saving the same run twice keeps one local record', () => {
    const record = completionFromRun(finishedRun());
    let list: Completion[] = [];
    list = upsertCompletion(list, record);
    list = upsertCompletion(list, { ...record, syncState: 'syncing' });
    expect(list).toHaveLength(1);
    expect(list[0].syncState).toBe('syncing');
  });

  test('offline retry saves exactly once on the remote (N020)', async () => {
    const remote = new FakeRemote();
    const record = completionFromRun(finishedRun());
    remote.online = false;
    expect(await attemptSync(record, remote.send)).toBe('retry');
    expect(remote.writes).toBe(0);
    remote.online = true;
    remote.failNext = 1;
    expect(await attemptSync(record, remote.send)).toBe('retry');
    expect(await attemptSync(record, remote.send)).toBe('synced');
    expect(await attemptSync(record, remote.send)).toBe('synced'); // duplicate delivery
    expect(remote.writes).toBe(1);
    expect(remote.records.size).toBe(1);
  });

  test('unsynced state is reported honestly', () => {
    const record = completionFromRun(finishedRun());
    const list = upsertCompletion([], record);
    expect(hasUnsynced(list)).toBe(true);
    expect(hasUnsynced(setSyncState(list, record.id, 'retry'))).toBe(true);
    expect(hasUnsynced(setSyncState(list, record.id, 'synced'))).toBe(false);
  });
});
