import type { MeritAnalysis } from "./merit-engine";
import type { DataSource } from "./types";

export interface MeritActionSuccess {
  ok: true;
  analysis: MeritAnalysis;
  source: DataSource;
  verifiedAt: string;
}

export interface MeritActionFailure {
  ok: false;
  errors: Record<string, string>;
}

export type MeritActionResult = MeritActionSuccess | MeritActionFailure;
