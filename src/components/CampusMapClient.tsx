"use client";

import dynamic from "next/dynamic";
import type { CampusMapPoint } from "@/components/CampusMapExplorer";

const CampusMapExplorer = dynamic(
  () => import("@/components/CampusMapExplorer").then((m) => m.CampusMapExplorer),
  { ssr: false, loading: () => <div className="rounded-[14px] border border-[#E2E4E8] bg-white p-8 text-sm text-body dark:border-[#282C32] dark:bg-[#17191C]">Loading campus map…</div> },
);

export function CampusMapClient({ points }: { points: CampusMapPoint[] }) {
  return <CampusMapExplorer points={points} />;
}
