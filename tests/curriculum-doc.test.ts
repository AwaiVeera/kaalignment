import { existsSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

import { renderCurriculumMarkdown } from '@/features/content/curriculum-doc';

const DOC = join(__dirname, '..', 'docs', 'CURRICULUM_DRAFT.md');

test('docs/CURRICULUM_DRAFT.md matches the app content (run `npm run curriculum` to update)', () => {
  const expected = renderCurriculumMarkdown();
  if (process.env.UPDATE_CURRICULUM === '1') writeFileSync(DOC, expected);
  expect(existsSync(DOC)).toBe(true);
  expect(readFileSync(DOC, 'utf8')).toBe(expected);
});
