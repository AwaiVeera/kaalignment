import { normaliseInviteCode, redeemInvite } from '@/features/invite/redeem';

const NOW = Date.UTC(2026, 11, 16);

describe('invite redemption (local fake)', () => {
  test('valid code returns a synthetic member', () => {
    expect(redeemInvite('KAAL-DEMO-1', NOW)).toEqual({
      status: 'valid',
      memberId: 'pilot-a',
      displayName: 'Pilot Member A',
    });
  });

  test('codes are trimmed and case-insensitive', () => {
    expect(normaliseInviteCode('  kaal-demo-1 ')).toBe('KAAL-DEMO-1');
    expect(redeemInvite(' kaal-demo-1', NOW).status).toBe('valid');
  });

  test('unknown, empty and prototype-named codes are invalid', () => {
    expect(redeemInvite('NOPE', NOW).status).toBe('invalid');
    expect(redeemInvite('', NOW).status).toBe('invalid');
    expect(redeemInvite('constructor', NOW).status).toBe('invalid');
    expect(redeemInvite('__proto__', NOW).status).toBe('invalid');
  });

  test('expired code is reported as expired', () => {
    expect(redeemInvite('KAAL-OLD-1', NOW).status).toBe('expired');
  });

  test('a code that expires exactly now is expired', () => {
    expect(redeemInvite('KAAL-DEMO-1', Date.UTC(2099, 0, 1)).status).toBe('expired');
  });

  test('already-used code is reported as used', () => {
    expect(redeemInvite('KAAL-USED-1', NOW).status).toBe('used');
  });
});
