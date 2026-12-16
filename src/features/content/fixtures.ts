/**
 * DRAFT CURRICULUM — awaiting Awai's review.
 * A starting outline written for correction, not coach-approved content (ticket N012).
 * docs/CURRICULUM_DRAFT.md is generated from this file: run `npm run curriculum`.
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
  /** No-equipment alternative. Required for every equipment exercise. */
  alternativeId?: string;
}

export interface Session {
  id: string;
  title: string;
  minutes: number;
  space: string;
  exerciseIds: string[];
}

export interface Week {
  number: number;
  theme: string;
  sessionIds: string[];
}

export interface Programme {
  id: string;
  version: string;
  title: string;
  weeks: Week[];
  /** All session ids in order, derived from weeks. */
  sessionIds: string[];
}

export const CONTENT_STATUS = 'Draft — awaiting Awai’s review' as const;

const SMALL = 'Room to stand with arms out to the sides.';
const CLEAR = 'Clear space of about two metres all around you. Nothing breakable nearby.';

function ex(
  id: string,
  name: string,
  equipment: Equipment,
  sets: number,
  repsLabel: string,
  cue: string,
  caption: string,
  alternativeId?: string,
): Exercise {
  return { id, name, cue, caption, equipment, sets, repsLabel, alternativeId };
}

const exerciseList: Exercise[] = [
  ex('ex-breath-stand', 'Standing breath', 'none', 2, '5 breaths',
    'Stand tall. Breathe in through the nose, out slowly.',
    'Feet hip-width apart, arms relaxed. Inhale for four counts, exhale for six. Keep the shoulders soft.'),
  ex('ex-wrist-circle', 'Wrist circles', 'none', 2, '8 each way',
    'Loose fists. Slow circles, both directions.',
    'Arms in front at waist height, hands in loose fists. Circle the wrists slowly one way, then the other.'),
  ex('ex-shoulder-circle', 'Shoulder circles', 'none', 2, '8 each way',
    'Slow, wide circles. Stay inside a comfortable range.',
    'Arms long by your sides. Draw slow circles with both shoulders, forwards then backwards. Stop if anything pinches.'),
  ex('ex-squat', 'Supported squat', 'none', 2, '8 reps',
    'Sit back and down, then stand tall.',
    'Feet a little wider than the hips. Sit back as if to a chair, only as low as is comfortable, then stand tall. Hold a wall or chair if you like.'),
  ex('ex-hip-hinge', 'Hip hinge', 'none', 2, '8 reps',
    'Soft knees. Push the hips back, long spine.',
    'Hands on the hips, knees slightly bent. Push the hips straight back while the chest tips forward, then stand tall again.'),
  ex('ex-overhead-reach', 'Overhead reach', 'none', 2, '6 reps',
    'Reach both arms up, ribs down.',
    'Raise both arms overhead as far as is comfortable without arching the lower back. Lower slowly.'),
  ex('ex-palm-press', 'Palm press hold', 'none', 3, '20 seconds',
    'Press the palms together at chest height.',
    'Palms together in front of the chest, elbows wide. Press gently and hold while breathing steadily. No equipment needed.'),
  ex('ex-mudgar-front-hold', 'Mudgar front hold', 'mudgar', 3, '20 seconds',
    'Two hands, club upright in front of the chest.',
    'Hold the club upright with both hands at chest height, elbows tucked. Stand tall and breathe steadily for the whole hold.',
    'ex-palm-press'),
  ex('ex-shoulder-tap', 'Hand to shoulder', 'none', 3, '5 each side',
    'Bring one hand to the same shoulder, then switch.',
    'Stand tall. Lift one hand to rest on the same-side shoulder, elbow pointing forward, lower it and switch sides. No equipment needed.'),
  ex('ex-mudgar-shoulder-rest', 'Mudgar shoulder rest', 'mudgar', 3, '5 each side',
    'From the front hold, rest the club on one shoulder, then the other.',
    'Start in the two-hand front hold. Guide the club slowly to rest on one shoulder, bring it back to the centre, then to the other shoulder. Move slowly and keep both hands on the club.',
    'ex-shoulder-tap'),
  ex('ex-arm-pendulum', 'Arm pendulum', 'none', 3, '10 swings',
    'Clasp the hands and swing side to side.',
    'Clasp your hands in front of the hips and swing the arms gently side to side. Keep the swing small. No equipment needed.'),
  ex('ex-mudgar-pendulum', 'Mudgar pendulum', 'mudgar', 3, '10 swings',
    'Small, easy swing side to side. Let the club lead.',
    'Hold the club in both hands, hanging in front of the hips. Swing it gently side to side like a pendulum. Keep the swing small.',
    'ex-arm-pendulum'),
  ex('ex-air-front-swing', 'Front swing without club', 'none', 3, '8 swings',
    'Clasped hands swing forward to chest height, then back.',
    'Clasp the hands. Hinge slightly at the hips and swing the arms forward to chest height, then let them fall back between the legs. No equipment needed.'),
  ex('ex-mudgar-front-swing', 'Mudgar small front swing', 'mudgar', 3, '8 swings',
    'Two hands. Swing forward to chest height, no higher.',
    'Hold the club in both hands, hanging in front. With a slight hip hinge, swing it forward to chest height and let it return under control. Keep it low and smooth.',
    'ex-air-front-swing'),
  ex('ex-arm-flow', 'Flow without club', 'none', 3, '3 rounds',
    'Palm press, two side swings, one front swing. Repeat.',
    'Link the no-equipment movements: hold a palm press for one breath, two arm pendulum swings, one front swing. That is one round.'),
  ex('ex-mudgar-flow', 'Mudgar flow', 'mudgar', 3, '3 rounds',
    'Front hold, two pendulums, one small front swing. Repeat.',
    'Link the club movements: front hold for one breath, two pendulum swings, one small front swing, and return to the hold. That is one round. Stay slow.',
    'ex-arm-flow'),
];

function s(id: string, name: string, minutes: number, space: string, exerciseIds: string[]): Session {
  return { id, title: name, minutes, space, exerciseIds };
}

const sessionList: Session[] = [
  s('w1-s1', 'Arrive and breathe', 8, SMALL, ['ex-breath-stand', 'ex-shoulder-circle', 'ex-squat']),
  s('w1-s2', 'Wrists and hips', 9, SMALL, ['ex-breath-stand', 'ex-wrist-circle', 'ex-hip-hinge']),
  s('w1-s3', 'Reach and hinge', 10, SMALL, ['ex-shoulder-circle', 'ex-overhead-reach', 'ex-hip-hinge', 'ex-squat']),
  s('w2-s1', 'First hold', 10, CLEAR, ['ex-breath-stand', 'ex-wrist-circle', 'ex-mudgar-front-hold']),
  s('w2-s2', 'Hold and squat', 12, CLEAR, ['ex-shoulder-circle', 'ex-mudgar-front-hold', 'ex-squat']),
  s('w2-s3', 'Shoulder rest', 12, CLEAR, ['ex-wrist-circle', 'ex-mudgar-front-hold', 'ex-mudgar-shoulder-rest']),
  s('w3-s1', 'First pendulum', 12, CLEAR, ['ex-shoulder-circle', 'ex-mudgar-front-hold', 'ex-mudgar-pendulum']),
  s('w3-s2', 'Pendulum and hinge', 13, CLEAR, ['ex-wrist-circle', 'ex-hip-hinge', 'ex-mudgar-pendulum']),
  s('w3-s3', 'First front swing', 14, CLEAR, ['ex-hip-hinge', 'ex-mudgar-pendulum', 'ex-mudgar-front-swing']),
  s('w4-s1', 'Linking movements', 14, CLEAR, ['ex-shoulder-circle', 'ex-mudgar-shoulder-rest', 'ex-mudgar-front-swing']),
  s('w4-s2', 'First flow', 15, CLEAR, ['ex-wrist-circle', 'ex-mudgar-pendulum', 'ex-mudgar-flow']),
  s('w4-s3', 'Foundations flow', 16, CLEAR, ['ex-breath-stand', 'ex-mudgar-front-hold', 'ex-mudgar-flow', 'ex-breath-stand']),
];

export const exercises: Record<string, Exercise> = Object.fromEntries(exerciseList.map((e) => [e.id, e]));
export const sessions: Record<string, Session> = Object.fromEntries(sessionList.map((x) => [x.id, x]));

const weeks: Week[] = [
  { number: 1, theme: 'Breath, posture and joints. No club.', sessionIds: ['w1-s1', 'w1-s2', 'w1-s3'] },
  { number: 2, theme: 'Meet the club: still holds.', sessionIds: ['w2-s1', 'w2-s2', 'w2-s3'] },
  { number: 3, theme: 'Small swings.', sessionIds: ['w3-s1', 'w3-s2', 'w3-s3'] },
  { number: 4, theme: 'Link it into a short flow.', sessionIds: ['w4-s1', 'w4-s2', 'w4-s3'] },
];

export const programme: Programme = {
  id: 'prog-foundations',
  version: 'draft-1',
  title: 'Mudgar Foundations',
  weeks,
  sessionIds: weeks.flatMap((w) => w.sessionIds),
};

export function getSession(id: string): Session | undefined {
  return Object.prototype.hasOwnProperty.call(sessions, id) ? sessions[id] : undefined;
}

export function getExercise(id: string): Exercise {
  if (!Object.prototype.hasOwnProperty.call(exercises, id)) throw new Error(`Unknown exercise: ${id}`);
  return exercises[id];
}

export function sessionNeedsEquipment(session: Session): boolean {
  return session.exerciseIds.some((id) => getExercise(id).equipment !== 'none');
}

/** The first session without a full completion, or undefined when all are done. */
export function nextSessionId(completedSessionIds: readonly string[]): string | undefined {
  return programme.sessionIds.find((id) => !completedSessionIds.includes(id));
}

export function weekOf(sessionId: string): Week | undefined {
  return programme.weeks.find((w) => w.sessionIds.includes(sessionId));
}

/** "Week 2, session 1 of 3" */
export function positionLabel(sessionId: string): string {
  const week = weekOf(sessionId);
  if (!week) return '';
  return `Week ${week.number}, session ${week.sessionIds.indexOf(sessionId) + 1} of ${week.sessionIds.length}`;
}

/** Plain reason shown on Today. Derived from the plan only, never from health data. */
export function whyNext(sessionId: string, completedSessionIds: readonly string[]): string {
  const index = programme.sessionIds.indexOf(sessionId);
  if (index <= 0) return 'It is the first session in your programme.';
  const previous = programme.sessionIds[index - 1];
  return completedSessionIds.includes(previous)
    ? `You finished ${positionLabel(previous).toLowerCase()}, so this is next.`
    : 'It is the next unfinished session in your programme.';
}

/** Total sets, with each club exercise optionally replaced by its alternative. */
export function exerciseIdsFor(session: Session, useAlternatives: boolean): string[] {
  return session.exerciseIds.map((id) => (useAlternatives ? (getExercise(id).alternativeId ?? id) : id));
}
