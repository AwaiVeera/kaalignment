/**
 * On-device persistence. Everything a member creates is stored under a key that
 * includes their member id, so one member can never be shown another's cache.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

import { emptySetup, type SetupAnswers } from '@/features/onboarding/setup';

import type { SessionRun } from './machine';
import type { Completion } from './sync';

const VERSION = 'v1';
const MEMBER_KEY = `kaal:${VERSION}:member`;

export interface Member {
  memberId: string;
  displayName: string;
}

export type CheckInAnswer = 'low' | 'steady' | 'high' | 'prefer-not-to-say' | 'skipped';

export interface CheckIn {
  /** Local calendar day, YYYY-MM-DD. */
  day: string;
  answer: CheckInAnswer;
}

export interface MemberData {
  run: SessionRun | null;
  completions: Completion[];
  checkIn: CheckIn | null;
  setup: SetupAnswers;
}

export const emptyMemberData: MemberData = {
  run: null,
  completions: [],
  checkIn: null,
  setup: emptySetup,
};

function dataKey(memberId: string) {
  return `kaal:${VERSION}:data:${memberId}`;
}

async function readJson<T>(key: string): Promise<T | null> {
  const raw = await AsyncStorage.getItem(key);
  if (raw === null) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null; // unreadable cache is treated as absent, never as data
  }
}

export async function loadMember(): Promise<Member | null> {
  return readJson<Member>(MEMBER_KEY);
}

export async function saveMember(member: Member): Promise<void> {
  await AsyncStorage.setItem(MEMBER_KEY, JSON.stringify(member));
}

export async function loadMemberData(memberId: string): Promise<MemberData> {
  const stored = await readJson<Partial<MemberData>>(dataKey(memberId));
  return { ...emptyMemberData, ...(stored ?? {}) };
}

export async function saveMemberData(memberId: string, data: MemberData): Promise<void> {
  await AsyncStorage.setItem(dataKey(memberId), JSON.stringify(data));
}

/** Sign out: remove the identity and that member's cached data from this device. */
export async function clearMember(memberId: string): Promise<void> {
  await AsyncStorage.multiRemove([MEMBER_KEY, dataKey(memberId)]);
}

export function localDay(now: number): string {
  const d = new Date(now);
  const month = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}
