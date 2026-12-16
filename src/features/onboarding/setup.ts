/**
 * First-run setup answers (screens E04–E07). Pure logic; stored on the device only.
 * The notice text is a DRAFT for Awai and a privacy reviewer to approve. It is not legal advice.
 */

export type Goal = 'learn-basics' | 'build-habit' | 'move-better';
export type Experience = 'new' | 'some' | 'regular';
export type Minutes = 10 | 15 | 20;

export interface SetupAnswers {
  welcomed?: boolean;
  goal?: Goal;
  experience?: Experience;
  hasMudgar?: boolean;
  minutes?: Minutes;
  /** true = confirmed 18 or over; false = said under 18. */
  adult?: boolean;
  /** Version of the pilot notice the member accepted. */
  noticeVersion?: string;
  completedAt?: number;
}

export const emptySetup: SetupAnswers = {};

export const PILOT_NOTICE_VERSION = 'draft-1';

export const PILOT_NOTICE: string[] = [
  'This is an early test version of KaaLignment for invited adults.',
  'It offers general movement practice. It is not medical advice, and it does not diagnose, treat or monitor any condition.',
  'Train within your own comfort. Stop if you feel pain, dizziness or anything that worries you, and speak to a qualified professional before continuing.',
  'In this version your answers and session history are kept on this phone only. Nothing is sent to a server.',
  'You can remove everything from this phone at any time with “Sign out and clear this phone”.',
];

export const DEFAULT_EXPERIENCE: Experience = 'new';
export const DEFAULT_MINUTES: Minutes = 15;

export const GOAL_LABELS: Record<Goal, string> = {
  'learn-basics': 'Learn the basics of mudgar',
  'build-habit': 'Build a regular practice',
  'move-better': 'Move and breathe better',
};

export const EXPERIENCE_LABELS: Record<Experience, string> = {
  new: 'New to this',
  some: 'Tried it a few times',
  regular: 'I train regularly',
};

export type SetupStep = 'welcome' | 'goals' | 'equipment' | 'access';
export type SetupStatus = SetupStep | 'ineligible' | 'done';

const ORDER: SetupStep[] = ['welcome', 'goals', 'equipment', 'access'];

/** Where a member should be sent: the first step they have not finished. */
export function setupStatus(answers: SetupAnswers): SetupStatus {
  if (answers.adult === false) return 'ineligible';
  if (!answers.welcomed) return 'welcome';
  if (!answers.goal || !answers.experience) return 'goals';
  if (answers.hasMudgar === undefined || !answers.minutes) return 'equipment';
  if (answers.adult !== true || answers.noticeVersion !== PILOT_NOTICE_VERSION) return 'access';
  return 'done';
}

export function isSetupComplete(answers: SetupAnswers): boolean {
  return setupStatus(answers) === 'done';
}

/** A member may open a step only if every earlier step is finished. */
export function canOpenStep(answers: SetupAnswers, step: SetupStep): boolean {
  const status = setupStatus(answers);
  if (status === 'done') return false;
  if (status === 'ineligible') return step === 'access';
  return ORDER.indexOf(step) <= ORDER.indexOf(status);
}

export function setupPath(status: SetupStatus): string {
  if (status === 'done') return '/today';
  if (status === 'ineligible') return '/setup/access';
  return `/setup/${status}`;
}
