"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type ShortlistKind = "BS_PROGRAM" | "FSC_TRACK";

export interface ShortlistItem {
  id: string; // stable unique key (e.g. "bs:<programId>" or "fsc:<collegeSlug>/<groupSlug>")
  kind: ShortlistKind;
  /** Display */
  title: string; // programme or group name
  instituteName: string;
  instituteShortName?: string;
  instituteSlug?: string;
  detailHref: string; // internal link
  officialUrl?: string;
  district?: string;
  /** Merit / chance (BS) */
  yourMerit?: number | null;
  closingMerit?: number | null;
  closingLabel?: string; // e.g. "2024 · 1st list"
  chanceLabel?: string; // Safe / Competitive / Low / Ineligible / Not rated
  quotaLabel?: string | null;
  /** Fees */
  semesterFee?: number | null; // BS per-semester
  annualFee?: number | null; // optional
  originalFeeLabel?: string; // e.g. "Rs. 62,000 / semester" or "Rs. 45,000 / year (1st)"
  waiverPercent?: number | null;
  netFee?: number | null;
  netFeeLabel?: string;
  /** FSc specific */
  fscYear1Fee?: number | null;
  fscYear2Fee?: number | null;
  fscTotal?: number | null;
  fscHostel?: boolean | null;
  /** Common */
  hostel?: boolean | null;
  notes?: string;
  savedAt: string; // ISO
}

export interface CalculatorSnapshot {
  updatedAt: string;
  matricMarks: number;
  matricTotal: number;
  fscMarks: number;
  fscTotal: number;
  matricPercent: number;
  fscPercent: number;
  studyGroup: string;
  gender: string;
  testLabel: string;
  testScoreLabel: string; // e.g. "ETEA 72/100 (72%)" or "Not provided"
  aggregateLabel?: string; // optional headline aggregate
  isHafiz: boolean;
  gapYears: number;
  quotaLabel: string;
}

interface ShortlistContextValue {
  items: ShortlistItem[];
  snapshot: CalculatorSnapshot | null;
  hydrated: boolean;
  add: (item: Omit<ShortlistItem, "savedAt">) => void;
  remove: (id: string) => void;
  clear: () => void;
  isSaved: (id: string) => boolean;
  saveSnapshot: (snapshot: CalculatorSnapshot) => void;
  clearSnapshot: () => void;
}

const STORAGE_KEY = "xmerit-shortlist-v1";
const SNAPSHOT_KEY = "xmerit-calculator-snapshot-v1";
const MAX_ITEMS = 6;

const ShortlistContext = createContext<ShortlistContextValue | null>(null);

function safeParseItems(raw: string | null): ShortlistItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x) => x && typeof x.id === "string" && typeof x.title === "string").slice(0, MAX_ITEMS) as ShortlistItem[];
  } catch {
    return [];
  }
}

function safeParseSnapshot(raw: string | null): CalculatorSnapshot | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as CalculatorSnapshot;
    if (!p || typeof p.updatedAt !== "string") return null;
    return p;
  } catch {
    return null;
  }
}

export function ShortlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ShortlistItem[]>([]);
  const [snapshot, setSnapshot] = useState<CalculatorSnapshot | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setItems(safeParseItems(localStorage.getItem(STORAGE_KEY)));
    setSnapshot(safeParseSnapshot(localStorage.getItem(SNAPSHOT_KEY)));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_ITEMS))); } catch { /* ignore */ }
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (snapshot) localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshot));
      else localStorage.removeItem(SNAPSHOT_KEY);
    } catch { /* ignore */ }
  }, [snapshot, hydrated]);

  const add = useCallback((item: Omit<ShortlistItem, "savedAt">) => {
    setItems((prev) => {
      if (prev.some((x) => x.id === item.id)) return prev;
      const next = [{ ...item, savedAt: new Date().toISOString() }, ...prev];
      return next.slice(0, MAX_ITEMS);
    });
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const isSaved = useCallback((id: string) => items.some((x) => x.id === id), [items]);

  const saveSnapshot = useCallback((s: CalculatorSnapshot) => setSnapshot(s), []);
  const clearSnapshot = useCallback(() => setSnapshot(null), []);

  const value = useMemo<ShortlistContextValue>(() => ({
    items, snapshot, hydrated, add, remove, clear, isSaved, saveSnapshot, clearSnapshot,
  }), [items, snapshot, hydrated, add, remove, clear, isSaved, saveSnapshot, clearSnapshot]);

  return <ShortlistContext.Provider value={value}>{children}</ShortlistContext.Provider>;
}

export function useShortlist(): ShortlistContextValue {
  const ctx = useContext(ShortlistContext);
  if (!ctx) {
    // Safe fallback so components can render outside provider in isolation (e.g. tests)
    return {
      items: [],
      snapshot: null,
      hydrated: false,
      add: () => {},
      remove: () => {},
      clear: () => {},
      isSaved: () => false,
      saveSnapshot: () => {},
      clearSnapshot: () => {},
    };
  }
  return ctx;
}
