import { personalization } from '../config/personalization';

export const NEW_YEAR_2027 = Date.parse(personalization.targetNewYearIso);

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function getNewYearStatus(now: number, target = NEW_YEAR_2027) {
  const remainingMs = Math.max(0, target - now);
  return { hasStarted: now >= target, remainingMs };
}

export function getCountdownParts(now: number, target = NEW_YEAR_2027): CountdownParts {
  let remainingSeconds = Math.ceil(Math.max(0, target - now) / 1000);
  const days = Math.floor(remainingSeconds / 86_400);
  remainingSeconds -= days * 86_400;
  const hours = Math.floor(remainingSeconds / 3_600);
  remainingSeconds -= hours * 3_600;
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds - minutes * 60;
  return { days, hours, minutes, seconds };
}

export type Clock = () => number;

export async function synchronizeClock(
  fetcher: typeof fetch = fetch,
  localNow: Clock = Date.now
): Promise<Clock> {
  const startedAt = localNow();
  try {
    const response = await fetcher('https://worldtimeapi.org/api/timezone/Asia/Kolkata', {
      cache: 'no-store',
      signal: AbortSignal.timeout(2500)
    });
    if (!response.ok) throw new Error('Time service unavailable');
    const data = (await response.json()) as { unixtime?: number };
    if (typeof data.unixtime !== 'number' || !Number.isFinite(data.unixtime)) {
      throw new Error('Invalid time response');
    }
    const finishedAt = localNow();
    const serverAt = data.unixtime * 1000;
    const offset = serverAt - (startedAt + finishedAt) / 2;
    return () => localNow() + offset;
  } catch {
    return localNow;
  }
}

export function createPreviewClock(mode: 'before' | 'after', realClock: Clock = Date.now): Clock {
  const realStart = realClock();
  const simulatedStart = mode === 'before' ? NEW_YEAR_2027 - 600_000 : NEW_YEAR_2027 + 60_000;
  return () => simulatedStart + (realClock() - realStart);
}
