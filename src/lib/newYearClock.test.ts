import { describe, expect, it, vi } from 'vitest';
import { createPreviewClock, getCountdownParts, getNewYearStatus, NEW_YEAR_2027, synchronizeClock } from './newYearClock';

describe('New Year 2027 clock', () => {
  it('uses midnight in Asia/Kolkata as the UTC instant', () => {
    expect(new Date(NEW_YEAR_2027).toISOString()).toBe('2026-12-31T18:30:00.000Z');
  });

  it('shows a positive countdown before the target', () => {
    expect(getNewYearStatus(NEW_YEAR_2027 - 1000).hasStarted).toBe(false);
    expect(getCountdownParts(NEW_YEAR_2027 - 86_401_000)).toEqual({ days: 1, hours: 0, minutes: 0, seconds: 1 });
  });

  it('never returns expired or negative countdown values', () => {
    expect(getNewYearStatus(NEW_YEAR_2027).remainingMs).toBe(0);
    expect(getCountdownParts(NEW_YEAR_2027 + 1)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });

  it('provides simulated pre- and post-New-Year clocks', () => {
    expect(getNewYearStatus(createPreviewClock('before')()).hasStarted).toBe(false);
    expect(getNewYearStatus(createPreviewClock('after')()).hasStarted).toBe(true);
  });

  it('falls back to the local injectable clock when network time is unavailable', async () => {
    const localClock = vi.fn(() => NEW_YEAR_2027 - 1234);
    const synced = await synchronizeClock(async () => { throw new Error('offline'); }, localClock);
    expect(synced()).toBe(NEW_YEAR_2027 - 1234);
  });
});
