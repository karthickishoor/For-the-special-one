import { beforeEach, describe, expect, it } from 'vitest';
import { NEW_YEAR_2027 } from '../lib/newYearClock';
import { useExperienceStore } from './experienceStore';

const beforeMidnight = NEW_YEAR_2027 - 1000;

beforeEach(() => {
  const values = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      clear: () => values.clear(),
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value)
    }
  });
  useExperienceStore.setState({
    stage: 'INTRO', wishes: { forMyself: '', for2027: '', forUs: '', message: '' },
    wishesPlaced: false, lanternLit: false, launched: false
  });
});

describe('lantern state transitions', () => {
  it('waits after lighting before midnight, then launches at midnight only once', () => {
    const store = useExperienceStore.getState();
    store.enter(beforeMidnight);
    useExperienceStore.getState().lightLantern(beforeMidnight);
    expect(useExperienceStore.getState().stage).toBe('LANTERN_LIT_WAITING');
    useExperienceStore.getState().newYearStarted(NEW_YEAR_2027);
    expect(useExperienceStore.getState().stage).toBe('LANTERN_ASCENDING');
    useExperienceStore.getState().newYearStarted(NEW_YEAR_2027 + 10);
    expect(useExperienceStore.getState().stage).toBe('LANTERN_ASCENDING');
  });

  it('launches immediately when lit after midnight', () => {
    useExperienceStore.getState().enter(NEW_YEAR_2027);
    useExperienceStore.getState().lightLantern(NEW_YEAR_2027);
    expect(useExperienceStore.getState().stage).toBe('LANTERN_ASCENDING');
  });

  it('starts the New Year scene without launching when the lantern is unlit', () => {
    useExperienceStore.getState().enter(beforeMidnight);
    useExperienceStore.getState().newYearStarted(NEW_YEAR_2027);
    expect(useExperienceStore.getState().stage).toBe('NEW_YEAR_STARTED');
    useExperienceStore.getState().newYearStarted(NEW_YEAR_2027 + 1000);
    expect(useExperienceStore.getState().stage).toBe('NEW_YEAR_STARTED');
  });

  it('restores a previously lit lantern into the post-New-Year scene without replaying launch', () => {
    useExperienceStore.getState().lightLantern(beforeMidnight);
    useExperienceStore.getState().enter(NEW_YEAR_2027 + 1);
    expect(useExperienceStore.getState().stage).toBe('CELEBRATION');
  });

  it('persists wishes and their placement state', () => {
    useExperienceStore.getState().saveWishes({ forMyself: 'peace', for2027: 'learn', forUs: 'travel', message: 'love' });
    useExperienceStore.getState().placeWishes();
    useExperienceStore.getState().enter(beforeMidnight);
    expect(useExperienceStore.getState().wishes.forUs).toBe('travel');
    expect(useExperienceStore.getState().wishesPlaced).toBe(true);
  });
});
