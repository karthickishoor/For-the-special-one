import { create } from 'zustand';
import { NEW_YEAR_2027 } from '../lib/newYearClock';

export type ExperienceState =
  | 'INTRO'
  | 'PRE_NEW_YEAR'
  | 'WISH_WRITING'
  | 'WISH_PLACED'
  | 'LANTERN_LIT_WAITING'
  | 'NEW_YEAR_STARTED'
  | 'LANTERN_ASCENDING'
  | 'CELEBRATION';

export interface Wishes {
  forMyself: string;
  for2027: string;
  forUs: string;
  message: string;
}

interface SavedExperience {
  wishes: Wishes;
  wishesPlaced: boolean;
  lanternLit: boolean;
  launched: boolean;
}

interface ExperienceStore extends SavedExperience {
  stage: ExperienceState;
  enter: (now: number) => void;
  beginWishWriting: () => void;
  saveWishes: (wishes: Wishes) => void;
  placeWishes: () => void;
  lightLantern: (now: number) => void;
  newYearStarted: (now: number) => void;
  finishLaunch: () => void;
}

const STORAGE_KEY = 'for-you-2027-experience';
const emptyWishes: Wishes = { forMyself: '', for2027: '', forUs: '', message: '' };

function readSaved(): SavedExperience {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value) return { ...emptySaved(), ...JSON.parse(value) as Partial<SavedExperience> };
  } catch {
    // Storage can be unavailable in private browsing; keep the experience usable.
  }
  return emptySaved();
}

function emptySaved(): SavedExperience {
  return { wishes: emptyWishes, wishesPlaced: false, lanternLit: false, launched: false };
}

function persist(saved: SavedExperience) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // Persistence is optional when browser storage is unavailable.
  }
}

export const useExperienceStore = create<ExperienceStore>((set, get) => ({
  ...emptySaved(),
  stage: 'INTRO',
  enter: (now) => {
    const saved = readSaved();
    const afterNewYear = now >= NEW_YEAR_2027;
    let stage: ExperienceState = afterNewYear ? 'NEW_YEAR_STARTED' : 'PRE_NEW_YEAR';
    if (afterNewYear && saved.lanternLit) stage = 'CELEBRATION';
    else if (!afterNewYear && saved.lanternLit) stage = 'LANTERN_LIT_WAITING';
    set({ ...saved, stage });
  },
  beginWishWriting: () => set({ stage: 'WISH_WRITING' }),
  saveWishes: (wishes) => {
    const saved = { ...get(), wishes };
    persist(saved);
    set({ wishes });
  },
  placeWishes: () => {
    const saved = { ...get(), wishesPlaced: true };
    persist(saved);
    set({ wishesPlaced: true, stage: 'WISH_PLACED' });
  },
  lightLantern: (now) => {
    const afterNewYear = now >= NEW_YEAR_2027;
    const saved = { ...get(), lanternLit: true, launched: afterNewYear };
    persist(saved);
    set({ ...saved, stage: afterNewYear ? 'LANTERN_ASCENDING' : 'LANTERN_LIT_WAITING' });
  },
  newYearStarted: (now) => {
    if (now < NEW_YEAR_2027) return;
    const current = get();
    if (current.stage === 'CELEBRATION' || current.stage === 'LANTERN_ASCENDING' || (!current.lanternLit && current.stage === 'NEW_YEAR_STARTED')) return;
    const saved = { ...current, launched: current.lanternLit };
    persist(saved);
    set({ ...saved, stage: current.lanternLit ? 'LANTERN_ASCENDING' : 'NEW_YEAR_STARTED' });
  },
  finishLaunch: () => set({ stage: 'CELEBRATION' })
}));
