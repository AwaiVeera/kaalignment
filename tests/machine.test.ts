import { getExercise, sessions } from '@/features/content/fixtures';
import {
  currentExercise,
  elapsedMs,
  exerciseIdAt,
  formatClock,
  nextSetKey,
  plannedSetCount,
  reduceRun,
  startRun,
  swapTargetId,
  type SessionRun,
} from '@/features/session/machine';

const T0 = 1_000_000;

function logAll(run: SessionRun, now: number): SessionRun {
  let current = run;
  let guard = 0;
  while (current.phase === 'active' && guard++ < 100) {
    current = reduceRun(current, { type: 'logSet', key: nextSetKey(current), now });
  }
  return current;
}

describe('session run', () => {
  test('starts active on the first exercise', () => {
    const run = startRun('w1-s1', 'run-1', T0);
    expect(run.phase).toBe('active');
    expect(currentExercise(run).id).toBe(sessions['w1-s1'].exerciseIds[0]);
  });

  test('rejects an unknown session', () => {
    expect(() => startRun('nope', 'run-1', T0)).toThrow();
  });

  test('P04: a double tap on log set records exactly one set', () => {
    const run = startRun('w1-s1', 'run-1', T0);
    const key = nextSetKey(run); // both taps were made against the same screen
    const once = reduceRun(run, { type: 'logSet', key, now: T0 + 10 });
    const twice = reduceRun(once, { type: 'logSet', key, now: T0 + 20 });
    expect(once.sets).toHaveLength(1);
    expect(twice).toBe(once);
  });

  test('logging every set finishes the session with all sets credited', () => {
    const run = logAll(startRun('w1-s1', 'run-1', T0), T0 + 60_000);
    expect(run.phase).toBe('done');
    expect(run.sets).toHaveLength(plannedSetCount(run));
    expect(new Set(run.sets.map((s) => s.key)).size).toBe(run.sets.length);
    expect(run.endedAt).toBe(T0 + 60_000);
  });

  test('timer stops while paused and continues after resume', () => {
    let run = startRun('w1-s1', 'run-1', T0);
    run = reduceRun(run, { type: 'pause', now: T0 + 30_000 });
    expect(elapsedMs(run, T0 + 500_000)).toBe(30_000);
    run = reduceRun(run, { type: 'resume', now: T0 + 500_000 });
    expect(elapsedMs(run, T0 + 510_000)).toBe(40_000);
  });

  test('sets cannot be logged while paused', () => {
    let run = startRun('w1-s1', 'run-1', T0);
    run = reduceRun(run, { type: 'pause', now: T0 + 1 });
    const after = reduceRun(run, { type: 'logSet', key: nextSetKey(run), now: T0 + 2 });
    expect(after).toBe(run);
  });

  test('P05: a run restored from storage keeps its sets and its timer', () => {
    let run = startRun('w1-s1', 'run-1', T0);
    run = reduceRun(run, { type: 'logSet', key: nextSetKey(run), now: T0 + 5_000 });
    const restored = JSON.parse(JSON.stringify(run)) as SessionRun; // app killed and reopened
    expect(restored.sets).toHaveLength(1);
    expect(elapsedMs(restored, T0 + 20_000)).toBe(20_000);
    const next = reduceRun(restored, { type: 'logSet', key: nextSetKey(restored), now: T0 + 21_000 });
    expect(next.sets).toHaveLength(2);
  });

  test('stop ends the run as partial and freezes the timer', () => {
    let run = startRun('w1-s1', 'run-1', T0);
    run = reduceRun(run, { type: 'logSet', key: nextSetKey(run), now: T0 + 5_000 });
    run = reduceRun(run, { type: 'stop', now: T0 + 9_000 });
    expect(run.phase).toBe('stopped');
    expect(elapsedMs(run, T0 + 99_000)).toBe(9_000);
    expect(reduceRun(run, { type: 'resume', now: T0 + 99_000 })).toBe(run);
  });

  test('stop works from paused', () => {
    let run = startRun('w1-s1', 'run-1', T0);
    run = reduceRun(run, { type: 'pause', now: T0 + 1_000 });
    run = reduceRun(run, { type: 'stop', now: T0 + 5_000 });
    expect(run.phase).toBe('stopped');
    expect(run.accumulatedMs).toBe(1_000);
  });

  test('swap switches to the no-equipment alternative and back', () => {
    let run = startRun('w2-s1', 'run-1', T0);
    while (currentExercise(run).equipment === 'none') run = reduceRun(run, { type: 'logSet', key: nextSetKey(run), now: T0 });
    expect(currentExercise(run).equipment).toBe('mudgar');
    const planned = exerciseIdAt(run, run.slot);
    const swapped = reduceRun(run, { type: 'swap', now: T0 });
    expect(currentExercise(swapped).equipment).toBe('none');
    expect(currentExercise(swapped).id).toBe(getExercise(planned).alternativeId);
    const back = reduceRun(swapped, { type: 'swap', now: T0 });
    expect(exerciseIdAt(back, back.slot)).toBe(planned);
  });

  test('swap is refused once a set is logged in that slot, and when there is no alternative', () => {
    const run = startRun('w1-s1', 'run-1', T0);
    expect(swapTargetId(run)).toBeUndefined();
    expect(reduceRun(run, { type: 'swap', now: T0 })).toBe(run);

    let held = startRun('w2-s1', 'run-2', T0);
    while (currentExercise(held).equipment === 'none') held = reduceRun(held, { type: 'logSet', key: nextSetKey(held), now: T0 });
    held = reduceRun(held, { type: 'logSet', key: nextSetKey(held), now: T0 });
    expect(reduceRun(held, { type: 'swap', now: T0 })).toBe(held);
  });

  test('no-mudgar start puts every club exercise on its alternative, still swappable', () => {
    let run = startRun('w3-s3', 'run-1', T0, { preferNoEquipment: true });
    const planned = sessions['w3-s3'].exerciseIds;
    planned.forEach((id, slot) => {
      expect(getExercise(exerciseIdAt(run, slot)).equipment).toBe('none');
      expect(exerciseIdAt(run, slot)).toBe(getExercise(id).alternativeId ?? id);
    });
    while (run.slot === 0) run = reduceRun(run, { type: 'logSet', key: nextSetKey(run), now: T0 });
    expect(swapTargetId(run)).toBe(planned[1]);
    expect(currentExercise(reduceRun(run, { type: 'swap', now: T0 })).equipment).toBe('mudgar');
    const finished = logAll(run, T0);
    expect(finished.phase).toBe('done');
    expect(finished.sets).toHaveLength(plannedSetCount(finished));
  });

  test('clock formatting', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(65_999)).toBe('1:05');
  });
});
