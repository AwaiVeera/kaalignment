import {
  exercises,
  getExercise,
  getSession,
  nextSessionId,
  positionLabel,
  programme,
  sessions,
  whyNext,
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
    expect(nextSessionId([])).toBe('w1-s1');
    expect(nextSessionId(['w1-s1'])).toBe('w1-s2');
    expect(nextSessionId(programme.sessionIds)).toBeUndefined();
  });

  test('draft programme is 4 weeks of 3 sessions, week 1 needs no club', () => {
    expect(programme.weeks.map((w) => w.number)).toEqual([1, 2, 3, 4]);
    for (const week of programme.weeks) expect(week.sessionIds).toHaveLength(3);
    expect(programme.sessionIds).toHaveLength(12);
    expect(new Set(programme.sessionIds).size).toBe(12);
    for (const id of programme.weeks[0].sessionIds) {
      for (const exerciseId of getSession(id)!.exerciseIds) expect(getExercise(exerciseId).equipment).toBe('none');
    }
  });

  test('position and reason text come from the plan', () => {
    expect(positionLabel('w2-s1')).toBe('Week 2, session 1 of 3');
    expect(whyNext('w1-s1', [])).toBe('It is the first session in your programme.');
    expect(whyNext('w1-s2', ['w1-s1'])).toBe('You finished week 1, session 1 of 3, so this is next.');
    expect(whyNext('w1-s3', ['w1-s1'])).toBe('It is the next unfinished session in your programme.');
  });
});
