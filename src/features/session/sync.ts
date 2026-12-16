/**
 * Completion records and their save state. The "server" here is simulated; the
 * contract it models is the real one: one record per run, safe to retry.
 */
import { plannedSetCount, type SessionRun } from './machine';

export type SyncState = 'local-complete' | 'syncing' | 'synced' | 'retry';

export interface Completion {
  /** Same as the run id, so a retried save can never create a second record. */
  id: string;
  sessionId: string;
  outcome: 'completed' | 'partial';
  setsCompleted: number;
  setsPlanned: number;
  activeMs: number;
  endedAt: number;
  syncState: SyncState;
}

export function completionFromRun(run: SessionRun): Completion {
  if (run.endedAt === null) throw new Error('Run has not ended');
  return {
    id: run.runId,
    sessionId: run.sessionId,
    outcome: run.phase === 'done' ? 'completed' : 'partial',
    setsCompleted: run.sets.length,
    setsPlanned: plannedSetCount(run),
    activeMs: run.accumulatedMs,
    endedAt: run.endedAt,
    syncState: 'local-complete',
  };
}

/** Insert or replace by id. Never produces two records for one run. */
export function upsertCompletion(list: readonly Completion[], record: Completion): Completion[] {
  const without = list.filter((c) => c.id !== record.id);
  return [...without, record];
}

export function setSyncState(
  list: readonly Completion[],
  id: string,
  syncState: SyncState,
): Completion[] {
  return list.map((c) => (c.id === id ? { ...c, syncState } : c));
}

export function completedSessionIds(list: readonly Completion[]): string[] {
  return list.filter((c) => c.outcome === 'completed').map((c) => c.sessionId);
}

export function hasUnsynced(list: readonly Completion[]): boolean {
  return list.some((c) => c.syncState !== 'synced');
}

export type SendCompletion = (record: Completion) => Promise<void>;

/** One attempt. Resolves to the state the record should now show. */
export async function attemptSync(record: Completion, send: SendCompletion): Promise<SyncState> {
  try {
    await send(record);
    return 'synced';
  } catch {
    return 'retry';
  }
}

/**
 * Simulated remote for this build. Keyed by completion id, so receiving the same
 * record twice still leaves exactly one. `failNext` lets tests and the demo
 * exercise the retry path.
 */
export class FakeRemote {
  readonly records = new Map<string, Completion>();
  writes = 0;
  failNext = 0;
  online = true;

  send: SendCompletion = async (record) => {
    if (!this.online) throw new Error('offline');
    if (this.failNext > 0) {
      this.failNext -= 1;
      throw new Error('simulated failure');
    }
    if (!this.records.has(record.id)) this.writes += 1;
    this.records.set(record.id, { ...record, syncState: 'synced' });
  };
}
