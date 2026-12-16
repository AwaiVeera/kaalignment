import {
  exercises,
  getExercise,
  getSession,
  nextSessionId,
  programme,
  sessions,
} from '@/features/content/fixtures';

describe('placeholder content', () => {
  test('every exercise has a cue and a caption', () => {
    for (const exercise of Object.values(exercises)) {
      expect(exercise.cue.length).toBeGreaterThan(0);
      expect(exercise.caption.length).toBeGreaterThan(0);
      expect(exercise.sets).toBeGreaterThan(0);
    }
  });

  test('every equipment exercise has a no-equipment alternative with the same set count', () => {
    for (const exercise of Object.values(exercises)) {
      if (exercise.equipment === 'none') continue;
      expect(exercise.alternativeId).toBeDefined();
      const alternative = getExercise(exercise.alternativeId!);
      expect(alternative.equipment).toBe('none');
      expect(alternative.sets).toBe(exercise.sets);
    }
  });

  test('programme and sessions reference only known ids', () => {
    for (const sessionId of programme.sessionIds) {
      const session = getSession(sessionId);
      expect(session).toBeDefined();
      for (const exerciseId of session!.exerciseIds) expect(() => getExercise(exerciseId)).not.toThrow();
    }
    expect(Object.keys(sessions).sort()).toEqual([...programme.sessionIds].sort());
  });

  test('unknown and prototype-named session ids are not found', () => {
    expect(getSession('nope')).toBeUndefined();
    expect(getSession('constructor')).toBeUndefined();
  });

  test('next session follows programme order and ends when all are done', () => {
    expect(nextSessionId([])).toBe('s1-arrive');
    expect(nextSessionId(['s1-arrive'])).toBe('s2-first-hold');
    expect(nextSessionId(programme.sessionIds)).toBeUndefined();
  });
});
