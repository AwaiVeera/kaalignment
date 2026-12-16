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
  check('valid invite reaches Today', await has('Hello, Pilot Member A'));
  check('Today shows next session and why', await has('Session 1 · Arrive and breathe') && await has('Why this one'));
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
  check('completed session advanced plan while unsynced', await has('Session 2 · First hold'));
  await page.reload();
  check('sync-pending state survives reload', await has('has not synced yet'));
  // after reload simulated-offline switch resets to online
  await btn('Retry sync').click();
  await page.waitForTimeout(500);
  check('retry clears pending banner', !(await page.getByText('has not synced yet').isVisible().catch(()=>false)));

  // Session 2: swap + stop early
  await btn('Start today’s session').click();
  await btn('Start workout').click();
  await btn('Mark set complete').click(); await page.waitForTimeout(150);
  await btn('Mark set complete').click(); await page.waitForTimeout(150);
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
  check('partial recap credits 3 of 7', stat2 === '3 of 7 sets', `(${stat2})`);
  await shot('10-recap-partial');
  await btn('Save session').click();
  check('online save reports synced', await has('Saved and synced.'));
  await page.reload();
  check('recap survives reload', await has('Saved and synced.'));
  await btn('Back to Today').click();
  check('partial session stays next', await has('Session 2 · First hold'));

  // Train tab
  await page.getByRole('tab', { name: 'Train' }).click().catch(async () => { await page.getByText('Train', { exact: true }).last().click(); });
  check('Train lists programme with statuses', await has('Foundations (placeholder)') && await has('Completed') && await has('Later'));
  await shot('11-train');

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
  check('different member starts fresh at Session 1', await has('Hello, Pilot Member B') && await has('Session 1 · Arrive and breathe'));

  check('no console/page errors', errors.length === 0, errors.slice(0,5).join(' | '));
  const failed = results.filter(r => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} checks passed`);
  await browser.close();
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error('CRASH', e.message.split('\n').slice(0,6).join('\n')); process.exit(2); });
