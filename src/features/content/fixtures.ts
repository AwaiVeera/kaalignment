/**
 * SYNTHETIC PLACEHOLDER CONTENT.
 * Written only to exercise the app's screens and states. It is not the approved
 * Foundations curriculum (ticket N012) and has not been reviewed by a coach.
 */

export type Equipment = 'mudgar' | 'none';

export interface Exercise {
  id: string;
  name: string;
  /** Short coach cue shown first in the player. */
  cue: string;
  /** Full text equivalent of what a demo clip would show. */
  caption: string;
  equipment: Equipment;
  sets: number;
  repsLabel: string;
  /** No-equipment / easier alternative. Required for every equipment exercise. */
  alternativeId?: string;
}

export interface Session {
  id: string;
  title: string;
  why: string;
  minutes: number;
  space: string;
  exerciseIds: string[];
}

export interface Programme {
  id: string;
  version: string;
  title: string;
  sessionIds: string[];
}

export const CONTENT_IS_PLACEHOLDER = true;

export const exercises: Record<string, Exercise> = {
  'ex-breath-stand': {
    id: 'ex-breath-stand',
    name: 'Standing breath',
    cue: 'Stand tall. Breathe in through the nose, out slowly.',
    caption:
      'Feet hip-width apart, arms relaxed. Inhale for four counts, exhale for six. Keep the shoulders soft.',
    equipment: 'none',
    sets: 2,
    repsLabel: '5 breaths',
  },
  'ex-shoulder-circle': {
    id: 'ex-shoulder-circle',
    name: 'Shoulder circles',
    cue: 'Slow, wide circles. Stay inside a comfortable range.',
    caption:
      'Arms long by your sides. Draw slow circles with both shoulders, forwards then backwards. Stop if anything pinches.',
    equipment: 'none',
    sets: 2,
    repsLabel: '8 each way',
  },
  'ex-mudgar-hold': {
    id: 'ex-mudgar-hold',
    name: 'Mudgar front hold',
    cue: 'Two hands, club upright in front of the chest.',
    caption:
      'Hold the club upright with both hands at chest height, elbows tucked. Stand tall and breathe steadily for the whole hold.',
    equipment: 'mudgar',
    sets: 3,
    repsLabel: '20 seconds',
    alternativeId: 'ex-prayer-hold',
  },
  'ex-prayer-hold': {
    id: 'ex-prayer-hold',
    name: 'Palm press hold',
    cue: 'Press the palms together at chest height.',
    caption:
      'Palms together in front of the chest, elbows wide. Press gently and hold while breathing steadily. No equipment needed.',
    equipment: 'none',
    sets: 3,
    repsLabel: '20 seconds',
  },
  'ex-mudgar-pendulum': {
    id: 'ex-mudgar-pendulum',
    name: 'Mudgar pendulum',
    cue: 'Small, easy swing side to side. Let the club lead.',
    caption:
      'Hold the club in both hands, hanging in front of the hips. Swing it gently side to side like a pendulum. Keep the swing small.',
    equipment: 'mudgar',
    sets: 3,
    repsLabel: '10 swings',
    alternativeId: 'ex-arm-pendulum',
  },
  'ex-arm-pendulum': {
    id: 'ex-arm-pendulum',
    name: 'Arm pendulum',
    cue: 'Clasp the hands and swing side to side.',
    caption:
      'Clasp your hands in front of the hips and swing the arms gently side to side. Keep the swing small. No equipment needed.',
    equipment: 'none',
    sets: 3,
    repsLabel: '10 swings',
  },
  'ex-squat': {
    id: 'ex-squat',
    name: 'Supported squat',
    cue: 'Sit back and down, then stand tall.',
    caption:
      'Feet a little wider than the hips. Sit back as if to a chair, only as low as is comfortable, then stand tall. Hold a wall or chair if you like.',
    equipment: 'none',
    sets: 2,
    repsLabel: '8 reps',
  },
};

export const sessions: Record<string, Session> = {
  's1-arrive': {
    id: 's1-arrive',
    title: 'Session 1 · Arrive and breathe',
    why: 'It is the first session in your programme, and it needs no equipment.',
    minutes: 8,
    space: 'Room to stand with arms out to the sides.',
    exerciseIds: ['ex-breath-stand', 'ex-shoulder-circle', 'ex-squat'],
  },
  's2-first-hold': {
    id: 's2-first-hold',
    title: 'Session 2 · First hold',
    why: 'You finished Session 1, so this is next in your programme.',
    minutes: 12,
    space: 'Clear space of about two metres all around you.',
    exerciseIds: ['ex-breath-stand', 'ex-mudgar-hold', 'ex-squat'],
  },
  's3-first-swing': {
    id: 's3-first-swing',
    title: 'Session 3 · First swing',
    why: 'You finished Session 2, so this is next in your programme.',
    minutes: 14,
    space: 'Clear space of about two metres all around you. Nothing breakable nearby.',
    exerciseIds: ['ex-shoulder-circle', 'ex-mudgar-hold', 'ex-mudgar-pendulum'],
  },
};

export const programme: Programme = {
  id: 'prog-placeholder-foundations',
  version: 'placeholder-1',
  title: 'Foundations (placeholder)',
  sessionIds: ['s1-arrive', 's2-first-hold', 's3-first-swing'],
};

export function getSession(id: string): Session | undefined {
  return Object.prototype.hasOwnProperty.call(sessions, id) ? sessions[id] : undefined;
}

export function getExercise(id: string): Exercise {
  const exercise = exercises[id];
  if (!exercise) throw new Error(`Unknown exercise: ${id}`);
  return exercise;
}

export function sessionNeedsEquipment(session: Session): boolean {
  return session.exerciseIds.some((id) => getExercise(id).equipment !== 'none');
}

/** The first session without a full completion, or undefined when all are done. */
export function nextSessionId(completedSessionIds: readonly string[]): string | undefined {
  return programme.sessionIds.find((id) => !completedSessionIds.includes(id));
}
