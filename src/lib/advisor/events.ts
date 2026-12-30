import type { AdvisorPrefillContext } from "./types";

export const OPEN_ADVISOR_EVENT = "xmerit:open-advisor";

export function openAdvisorDrawer(detail?: AdvisorPrefillContext) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<AdvisorPrefillContext | undefined>(OPEN_ADVISOR_EVENT, { detail }),
  );
}
