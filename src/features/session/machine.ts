/**
 * Workout run state. Pure functions only: no clocks, storage or React in here,
 * so every transition can be tested and replayed after an app restart.
 */
import { getExercise, getSession } from '@/features/content/fixtures';

export type RunPhase = 'active' | 'paused' | 'stopped' | 'done';

export interface LoggedSet {
  /** Idempotency key: a repeated tap or retry with the same key is ignored. */
  key: string;
  slot: number;
  exerciseId: string;
  setNumber: number;
  at: number;
}

export interface SessionRun {
  runId: string;
  sessionId: string;
  phase: RunPhase;
  startedAt: number;
  endedAt: number | null;
  /** Active time accumulated before the current active stretch. */
  accumulatedMs: number;
  /** When the current active stretch began; null while not active. */
  activeSince: number | null;
  /** Index into the session's exercise list. */
  slot: number;
  /** slot -> exercise id chosen instead of the planned one. */
  swaps: Record<number, string>;
  sets: LoggedSet[];
}

export type RunAction =
  | { type: 'logSet'; key: string; now: number }
  | { type: 'pause'; now: number }
  | { type: 'resume'; now: number }
  | { type: 'swap'; now: number }
  | { type: 'stop'; now: number };

export interface StartOptions {
  /** Start every club exercise on its no-equipment alternative. Still swappable back. */
  preferNoEquipment?: boolean;
}

export function startRun(
  sessionId: string,
  runId: string,
  now: number,
  options: StartOptions = {},
): SessionRun {
  const session = getSession(sessionId);
  if (!session) throw new Error(`Unknown session: ${sessionId}`);
  const swaps: Record<number, string> = {};
  if (options.preferNoEquipment) {
    session.exerciseIds.forEach((id, slot) => {
      const alternative = getExercise(id).alternativeId;
      if (alternative) swaps[slot] = alternative;
    });
  }
  return {
    runId,
    sessionId,
    phase: 'active',
    startedAt: now,
    endedAt: null,
    accumulatedMs: 0,
    activeSince: now,
    slot: 0,
    swaps,
    sets: [],
  };
}

function plannedExerciseIds(run: SessionRun): string[] {
  return getSession(run.sessionId)!.exerciseIds;
}

export function exerciseIdAt(run: SessionRun, slot: number): string {
  return run.swaps[slot] ?? plannedExerciseIds(run)[slot];
}

export function currentExercise(run: SessionRun) {
  return getExercise(exerciseIdAt(run, run.slot));
}

export function setsLoggedInSlot(run: SessionRun, slot: number): number {
  return run.sets.filter((s) => s.slot === slot).length;
}

/** Key for the set the member is about to log, derived from what is on screen. */
export function nextSetKey(run: SessionRun): string {
  return `${run.runId}:${run.slot}:${setsLoggedInSlot(run, run.slot) + 1}`;
}

export function plannedSetCount(run: SessionRun): number {
  return plannedExerciseIds(run).reduce(
    (total, _id, slot) => total + getExercise(exerciseIdAt(run, slot)).sets,
    0,
  );
}

export function elapsedMs(run: SessionRun, now: number): number {
  const live = run.activeSince === null ? 0 : Math.max(0, now - run.activeSince);
  return run.accumulatedMs + live;
}

/** The alternative the member can swap to in the current slot, if any. */
export function swapTargetId(run: SessionRun): string | undefined {
  const planned = plannedExerciseIds(run)[run.slot];
  const current = exerciseIdAt(run, run.slot);
  if (current !== planned) return planned;
  return getExercise(planned).alternativeId;
}

function freeze(run: SessionRun, now: number): Pick<SessionRun, 'accumulatedMs' | 'activeSince'> {
  return { accumulatedMs: elapsedMs(run, now), activeSince: null };
}

export function reduceRun(run: SessionRun, action: RunAction): SessionRun {
  switch (action.type) {
    case 'logSet': {
      if (run.phase !== 'active') return run;
      if (action.key !== nextSetKey(run)) return run; // duplicate or stale tap
      const exercise = currentExercise(run);
      const setNumber = setsLoggedInSlot(run, run.slot) + 1;
      const sets = [
        ...run.sets,
        { key: action.key, slot: run.slot, exerciseId: exercise.id, setNumber, at: action.now },
      ];
      const slotDone = setNumber >= exercise.sets;
      const lastSlot = run.slot >= plannedExerciseIds(run).length - 1;
      if (slotDone && lastSlot) {
        return { ...run, sets, phase: 'done', endedAt: action.now, ...freeze(run, action.now) };
      }
      return { ...run, sets, slot: slotDone ? run.slot + 1 : run.slot };
    }
    case 'pause':
      if (run.phase !== 'active') return run;
      return { ...run, phase: 'paused', ...freeze(run, action.now) };
    case 'resume':
      if (run.phase !== 'paused') return run;
      return { ...run, phase: 'active', activeSince: action.now };
    case 'swap': {
      if (run.phase !== 'active' && run.phase !== 'paused') return run;
      // Swapping after sets are logged in this slot would misattribute them.
      if (setsLoggedInSlot(run, run.slot) > 0) return run;
      const target = swapTargetId(run);
      if (!target) return run;
      const swaps = { ...run.swaps };
      if (target === plannedExerciseIds(run)[run.slot]) delete swaps[run.slot];
      else swaps[run.slot] = target;
      return { ...run, swaps };
    }
    case 'stop':
      if (run.phase !== 'active' && run.phase !== 'paused') return run;
      return { ...run, phase: 'stopped', endedAt: action.now, ...freeze(run, action.now) };
  }
}

export function isFinished(run: SessionRun): boolean {
  return run.phase === 'done' || run.phase === 'stopped';
}

export function formatClock(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
