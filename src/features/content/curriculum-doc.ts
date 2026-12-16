import { CONTENT_STATUS, getExercise, getSession, programme } from './fixtures';

/** The whole programme as Markdown, for review. docs/CURRICULUM_DRAFT.md must equal this. */
export function renderCurriculumMarkdown(): string {
  const lines: string[] = [
    `# ${programme.title} — curriculum draft`,
    '',
    `**Status: ${CONTENT_STATUS}.** Version \`${programme.version}\`.`,
    '',
    'This is a starting outline written for Awai to correct. It is not coach-approved. To change',
    'anything, say it in plain words, for example: "Week 2, session 1: replace Wrist circles with',
    'Shoulder circles" or "Mudgar front hold: 3 sets of 30 seconds".',
    '',
    'Generated from `src/features/content/fixtures.ts`. Do not edit by hand; run `npm run curriculum`.',
    '',
  ];
  for (const week of programme.weeks) {
    lines.push(`## Week ${week.number} — ${week.theme}`, '');
    week.sessionIds.forEach((sessionId, index) => {
      const session = getSession(sessionId)!;
      lines.push(
        `### Session ${index + 1}: ${session.title} (about ${session.minutes} min)`,
        '',
        `Space: ${session.space}`,
        '',
        '| # | Exercise | Sets | Coach cue | No-equipment option |',
        '|---|----------|------|-----------|---------------------|',
      );
      session.exerciseIds.forEach((exerciseId, slot) => {
        const e = getExercise(exerciseId);
        const alt = e.alternativeId ? getExercise(e.alternativeId).name : e.equipment === 'none' ? '(no equipment needed)' : '—';
        lines.push(`| ${slot + 1} | ${e.name} | ${e.sets} × ${e.repsLabel} | ${e.cue} | ${alt} |`);
      });
      lines.push('');
    });
  }
  lines.push('## Exercise descriptions', '', '| Exercise | Equipment | Description shown in the app |', '|---|---|---|');
  const used = new Set<string>();
  for (const sessionId of programme.sessionIds) {
    for (const id of getSession(sessionId)!.exerciseIds) {
      used.add(id);
      const alt = getExercise(id).alternativeId;
      if (alt) used.add(alt);
    }
  }
  for (const id of used) {
    const e = getExercise(id);
    lines.push(`| ${e.name} | ${e.equipment === 'mudgar' ? 'Mudgar' : 'None'} | ${e.caption} |`);
  }
  lines.push('');
  return lines.join('\n');
}
