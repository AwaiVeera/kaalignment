/**
 * LOCAL FAKE of invite redemption for the first slice. In the real app this is a
 * server call (Firebase Function) with rate limiting; codes never live in the client.
 * These codes are synthetic and grant nothing outside this build.
 */

export type InviteResult =
  | { status: 'valid'; memberId: string; displayName: string }
  | { status: 'invalid' }
  | { status: 'expired' }
  | { status: 'used' };

interface FakeInvite {
  memberId: string;
  displayName: string;
  expiresAt: number;
  usedElsewhere: boolean;
}

const FAKE_INVITES: Record<string, FakeInvite> = {
  'KAAL-DEMO-1': {
    memberId: 'pilot-a',
    displayName: 'Pilot Member A',
    expiresAt: Date.UTC(2099, 0, 1),
    usedElsewhere: false,
  },
  'KAAL-DEMO-2': {
    memberId: 'pilot-b',
    displayName: 'Pilot Member B',
    expiresAt: Date.UTC(2099, 0, 1),
    usedElsewhere: false,
  },
  'KAAL-OLD-1': {
    memberId: 'pilot-c',
    displayName: 'Pilot Member C',
    expiresAt: Date.UTC(2026, 0, 1),
    usedElsewhere: false,
  },
  'KAAL-USED-1': {
    memberId: 'pilot-d',
    displayName: 'Pilot Member D',
    expiresAt: Date.UTC(2099, 0, 1),
    usedElsewhere: true,
  },
};

export function normaliseInviteCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

export function redeemInvite(rawCode: string, now: number): InviteResult {
  const code = normaliseInviteCode(rawCode);
  if (!Object.prototype.hasOwnProperty.call(FAKE_INVITES, code)) return { status: 'invalid' };
  const invite = FAKE_INVITES[code];
  if (invite.usedElsewhere) return { status: 'used' };
  if (now >= invite.expiresAt) return { status: 'expired' };
  return { status: 'valid', memberId: invite.memberId, displayName: invite.displayName };
}
