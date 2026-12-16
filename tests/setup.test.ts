import {
  canOpenStep,
  isSetupComplete,
  PILOT_NOTICE_VERSION,
  setupPath,
  setupStatus,
  type SetupAnswers,
} from '@/features/onboarding/setup';

const welcomed: SetupAnswers = { welcomed: true };
const goals: SetupAnswers = { ...welcomed, goal: 'learn-basics', experience: 'new' };
const equipment: SetupAnswers = { ...goals, hasMudgar: false, minutes: 15 };
const complete: SetupAnswers = { ...equipment, adult: true, noticeVersion: PILOT_NOTICE_VERSION };

describe('setup steps', () => {
  test('steps come in order as answers are added', () => {
    expect(setupStatus({})).toBe('welcome');
    expect(setupStatus(welcomed)).toBe('goals');
    expect(setupStatus(goals)).toBe('equipment');
    expect(setupStatus(equipment)).toBe('access');
    expect(setupStatus(complete)).toBe('done');
    expect(isSetupComplete(complete)).toBe(true);
  });

  test('"no mudgar" is an answer, not a missing one', () => {
    expect(setupStatus({ ...goals, hasMudgar: false, minutes: 10 })).toBe('access');
    expect(setupStatus({ ...goals, minutes: 10 })).toBe('equipment');
  });

  test('partial setup resumes at the first unfinished step after a restart', () => {
    const restored = JSON.parse(JSON.stringify(goals)) as SetupAnswers;
    expect(setupPath(setupStatus(restored))).toBe('/setup/equipment');
  });

  test('under 18 is ineligible and can never be complete', () => {
    const minor: SetupAnswers = { ...equipment, adult: false, noticeVersion: PILOT_NOTICE_VERSION };
    expect(setupStatus(minor)).toBe('ineligible');
    expect(isSetupComplete(minor)).toBe(false);
    expect(setupPath('ineligible')).toBe('/setup/access');
    expect(canOpenStep(minor, 'access')).toBe(true);
    expect(canOpenStep(minor, 'goals')).toBe(false);
  });

  test('adult confirmation without accepting the current notice is not complete', () => {
    expect(setupStatus({ ...equipment, adult: true })).toBe('access');
    expect(setupStatus({ ...equipment, adult: true, noticeVersion: 'older' })).toBe('access');
  });

  test('later steps cannot be opened early; earlier ones can be revisited', () => {
    expect(canOpenStep({}, 'welcome')).toBe(true);
    expect(canOpenStep({}, 'access')).toBe(false);
    expect(canOpenStep(goals, 'welcome')).toBe(true);
    expect(canOpenStep(goals, 'equipment')).toBe(true);
    expect(canOpenStep(goals, 'access')).toBe(false);
    expect(canOpenStep(complete, 'welcome')).toBe(false);
  });
});
