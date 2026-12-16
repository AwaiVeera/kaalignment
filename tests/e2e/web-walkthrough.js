const { chromium } = require('playwright');
const shots = process.argv[2];
const results = [];
const check = (name, ok, extra='') => { results.push({name, ok}); console.log(`${ok?'PASS':'FAIL'}  ${name} ${extra}`); };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: 'dark' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
  const B = 'http://localhost:8123';
  const btn = (name) => page.getByRole('button', { name, exact: true });
  const has = async (text) => { try { await page.getByText(text).filter({ visible: true }).first().waitFor({ timeout: 4000 }); return true; } catch { return false; } };
  const shot = (n) => page.screenshot({ path: `${shots}/${n}.png` });

  await page.goto(B + '/');
  check('unauthenticated visit lands on invite screen', await has('Enter the invite code'));
  await page.goto(B + '/today');
  check('direct /today without invite redirects to invite', await has('Enter the invite code'));
  check('Claim disabled while code empty', await btn('Claim my spot').isDisabled());

  const input = page.getByLabel('Invite code');
  await input.fill('NOPE'); await btn('Claim my spot').click();
  check('invalid invite message', await has('was not recognised'));
  await input.fill('KAAL-OLD-1'); await btn('Claim my spot').click();
  check('expired invite message', await has('has expired'));
  await input.fill('KAAL-USED-1'); await btn('Claim my spot').click();
  check('used invite message', await has('already been claimed'));
  await shot('01-invite-used');
  await btn('Join waitlist').click();
  check('waitlist labelled unavailable', await has('waitlist is not available'));

  await input.fill(' kaal-demo-1 '); await btn('Claim my spot').click();
  // Setup E04–E07
  check('valid invite opens Welcome (E04)', await has('Welcome, Pilot Member A'));
  await page.goto(B + '/today');
  check('Today is blocked until setup is done', await has('Step 1 of 4'));
  await btn('Learn what we collect').click();
  check('data notice expands', await has('kept on this phone only'));
  await btn('Set my goal').click();
  check('goals step (E05)', await has('What brings you here?'));
  check('Continue disabled until a goal is chosen', await btn('Continue').isDisabled());
  check('beginner is preselected', await page.getByRole('radio', { name: 'New to this' }).isChecked());
  await page.getByRole('radio', { name: 'Build a regular practice' }).click();
  await shot('13-setup-goals');
  await btn('Continue').click();
  check('equipment step (E06)', await has('Your club and your time'));
  await page.goto(B + '/');
  check('reload mid-setup resumes at equipment', await has('Your club and your time'));
  await page.goto(B + '/setup/access');
  check('later step cannot be opened early', await has('Your club and your time'));
  await btn('Build my plan').click();
  check('access step (E07) shows draft notice', await has('Before you start') && await has('draft wording, not yet reviewed'));
  check('Continue disabled until age chosen', await btn('Continue to my plan').isDisabled());
  await page.getByRole('radio', { name: 'I am under 18' }).click();
  await btn('Continue').click();
  check('under 18 is told the pilot is adults only', await has('This pilot is for adults only'));
  await shot('14-setup-ineligible');
  await page.goto(B + '/today');
  check('under 18 cannot reach Today', await has('This pilot is for adults only'));
  await btn('I chose the wrong answer').click();
  await page.getByRole('radio', { name: 'I am 18 or over' }).click();
  await shot('15-setup-access');
  await btn('Continue to my plan').click();
  check('setup complete reaches Today', await has('Hello, Pilot Member A'));
  check('Today shows next session and why', await has('Arrive and breathe') && await has('Week 1, session 1 of 3') && await has('It is the first session'));
  await shot('02-today');

  await btn('Check in').click();
  check('check-in save disabled until a choice', await btn('Save check-in').isDisabled());
  await btn('Skip for now').click();
  check('check-in skip returns to Today', await has("Today’s check-in: Skipped"));
  await btn('Change check-in').click();
  await page.getByRole('radio', { name: 'Steady' }).click();
  await shot('03-check-in');
  await btn('Save check-in').click();
  check('check-in saved', await has("Today’s check-in: Steady"));

  // Do session 1 fully, with double-click, pause/resume, reload
  await btn('Start today’s session').click();
  check('prep shows space and equipment', await has('Space') && await has('Equipment'));
  await btn('See alternatives').click();
  check('alternatives expand', await has('Needs no equipment.'));
  await shot('04-prep');
  await btn('Start workout').click();
  check('player shows first exercise and cue', await has('Standing breath') && await has('Coach cue'));
  await shot('05-player');
  await btn('Mark set complete').dblclick();
  await page.waitForTimeout(300);
  check('double click logs at most the taps made, set 1 acknowledged', await has('logged for Standing breath'));
  const afterDbl = await page.getByText(/Set \d of 2 ·/).filter({ visible: true }).first().textContent().catch(()=>null) || await page.getByText(/Set \d of \d/).first().textContent();
  console.log('   after double click header:', afterDbl);
  await btn('Pause').click();
  check('pause shows paused state', await has('Paused. Your sets and time are kept'));
  const t1 = await page.getByLabel(/Session time/).textContent();
  await page.waitForTimeout(2200);
  const t2 = await page.getByLabel(/Session time/).textContent();
  check('timer frozen while paused', t1 === t2, `(${t1} -> ${t2})`);
  await shot('06-paused');
  await page.reload();
  check('reload mid-workout restores paused session', await has('Paused. Your sets and time are kept'));
  const t3 = await page.getByLabel(/Session time/).textContent();
  check('timer value survived reload', t3 === t2, `(${t2} -> ${t3})`);
  await btn('Resume').click();
  await page.waitForTimeout(1600);
  const t4 = await page.getByLabel(/Session time/).textContent();
  check('timer runs again after resume', t4 !== t3, `(${t3} -> ${t4})`);

  // go to Today mid-run
  await page.goto(B + '/today');
  check('Today offers resume for in-progress run', await has('In progress'));
  await btn('Resume session').click();
  await btn('Mark set complete').waitFor({ timeout: 5000 });
  let guard = 0;
  while (guard++ < 20 && await btn('Mark set complete').isVisible().catch(()=>false)) {
    await btn('Mark set complete').click(); await page.waitForTimeout(150);
  }
  check('finishing all sets reaches recap', await has('Session complete'));
  const stat = await page.getByText(/\d+ of \d+ sets/).filter({ visible: true }).first().textContent();
  check('recap credits 6 of 6 sets (no duplicates)', stat === '6 of 6 sets', `(${stat})`);
  await shot('07-recap-unsaved');

  // offline save -> retry -> synced
  await page.goto(B + '/today');
  check('Today flags finished-but-unsaved session', await has('Not saved yet'));
  await page.getByRole('switch').click();
  await btn('Go to recap').click();
  await btn('Save session').click();
  check('offline save reports saved-on-phone, not synced', await has('Saved on this phone, but not synced'));
  await shot('08-recap-retry');
  await btn('Back to Today').click();
  check('Today shows sync pending', await has('has not synced yet'));
  check('completed session advanced plan while unsynced', await has('Wrists and hips') && await has('You finished week 1, session 1 of 3'));
  await page.reload();
  check('sync-pending state survives reload', await has('has not synced yet'));
  // after reload simulated-offline switch resets to online
  await btn('Retry sync').click();
  await page.waitForTimeout(500);
  check('retry clears pending banner', !(await page.getByText('has not synced yet').isVisible().catch(()=>false)));

  // Week 2 club session from Train: swap + stop early
  await page.getByRole('tab', { name: 'Train' }).click();
  check('Train groups by week with draft status', await has('Mudgar Foundations') && await has('Week 4') && await has('awaiting Awai’s review'));
  await shot('11-train');
  await btn('Open session: week 2, First hold').click();
  check('prep shows club needed with alternative', await has('One mudgar (club)'));
  await btn('Start workout').click();
  for (let i = 0; i < 4; i++) { await btn('Mark set complete').click(); await page.waitForTimeout(150); }
  check('reaches mudgar exercise', await has('Mudgar front hold'));
  await btn('Swap to no-equipment').click();
  check('swap shows no-equipment alternative', await has('Palm press hold'));
  await shot('09-swapped');
  await btn('Mark set complete').click(); await page.waitForTimeout(150);
  check('swap hidden after a set is logged in slot', !(await page.getByRole('button', { name: /Swap/ }).isVisible().catch(()=>false)));
  await btn('Stop session').click();
  check('stop asks for confirmation', await has('Stop this session?'));
  await btn('Keep going').click();
  check('keep going cancels stop', await btn('Mark set complete').isVisible());
  await btn('Stop session').click();
  await btn('Stop and see recap').click();
  check('stopped session recap is partial', await has('Session stopped early'));
  const stat2 = await page.getByText(/\d+ of \d+ sets/).filter({ visible: true }).first().textContent();
  check('partial recap credits 5 of 7', stat2 === '5 of 7 sets', `(${stat2})`);
  await shot('10-recap-partial');
  await btn('Save session').click();
  check('online save reports synced', await has('Saved and synced.'));
  await page.reload();
  check('recap survives reload', await has('Saved and synced.'));
  await btn('Back to Today').click();
  check('plan still shows the next unfinished session', await has('Wrists and hips'));

  await page.getByRole('tab', { name: 'Train' }).click();
  check('Train shows statuses', await has('Session 1 · Completed') && await has('Session 2 · Next') && await has('Session 3 · Later'));

  // unknown session
  await page.goto(B + '/session/constructor');
  check('unknown session id handled', await has('Session not found'));

  // light theme screenshot
  const light = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: 'light', storageState: await ctx.storageState() });
  const lp = await light.newPage(); await lp.goto(B + '/today'); await lp.getByText('Hello,').waitFor({timeout:5000}).catch(()=>{});
  await lp.screenshot({ path: `${shots}/12-today-light.png` }); await light.close();

  // sign out clears
  await page.goto(B + '/today');
  await btn('Sign out and clear this phone').click();
  check('sign out returns to invite', await has('Enter the invite code'));
  const keys = await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('kaal:')));
  check('sign out removed stored member data', keys.length === 0, `(${JSON.stringify(keys)})`);
  // second member sees nothing of first
  await page.getByLabel('Invite code').fill('KAAL-DEMO-2'); await btn('Claim my spot').click();
  check('different member starts fresh at setup', await has('Welcome, Pilot Member B'));
  await btn('Set my goal').click();
  await page.getByRole('radio', { name: 'Learn the basics of mudgar' }).click();
  await btn('Continue').click();
  await btn('Train without equipment').click();
  await page.getByRole('radio', { name: 'I am 18 or over' }).click();
  await btn('Continue to my plan').click();
  check('second member sees none of the first member’s history', await has('Hello, Pilot Member B') && await has('It is the first session'));
  await page.getByRole('tab', { name: 'Train' }).click();
  check('no-club member sees no-equipment versions', await has('No-equipment version'));
  await btn('Open session: week 2, First hold').click();
  check('prep explains no club is needed', await has('None needed. You chose to train without a club'));
  await btn('Start workout').click();
  for (let i = 0; i < 4; i++) { await btn('Mark set complete').click(); await page.waitForTimeout(150); }
  check('club exercise starts on its no-equipment version', await has('Palm press hold'));
  check('member can still switch to the club', await btn('Swap to mudgar version').isVisible());
  await shot('16-no-club-player');
  await btn('Sign out and clear this phone').isVisible().catch(() => false);
  await page.goto(B + '/today');
  await btn('I do not agree — sign out').isVisible().catch(() => false);

  check('no console/page errors', errors.length === 0, errors.slice(0,5).join(' | '));
  const failed = results.filter(r => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} checks passed`);
  await browser.close();
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error('CRASH', e.message.split('\n').slice(0,6).join('\n')); process.exit(2); });
