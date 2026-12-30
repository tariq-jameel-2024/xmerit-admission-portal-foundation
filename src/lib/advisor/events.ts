import type { AdvisorPrefillContext } from "./types";

export const OPEN_ADVISOR_EVENT = "xmerit:open-advisor";
export const ADVISOR_STATE_EVENT = "xmerit:advisor-state";

export function openAdvisorDrawer(detail?: AdvisorPrefillContext) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<AdvisorPrefillContext | undefined>(OPEN_ADVISOR_EVENT, { detail }),
  );
}

export function emitAdvisorState(open: boolean) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<{ open: boolean }>(ADVISOR_STATE_EVENT, { detail: { open } }),
  );
}
