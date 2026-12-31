"use client";

import dynamic from "next/dynamic";

const CampusLocationCard = dynamic(
  () => import("@/components/CampusLocationCard").then((m) => m.CampusLocationCard),
  {
    ssr: false,
    loading: () => (
      <div className="overflow-hidden rounded-[14px] border border-[#E2E4E8] bg-white dark:border-[#282C32] dark:bg-[#17191C]">
        <div className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#DC2626]">Campus Location</p>
          <p className="mt-1 text-[13px] font-semibold text-ink">Loading map…</p>
        </div>
        <div className="h-[220px] w-full bg-[#FAFAFA] dark:bg-[#111214]" />
      </div>
    ),
  },
);

export function CampusLocationCardClient(props: {
  slug: string;
  name: string;
  lat: number;
  lng: number;
  address: string;
  transitNote: string;
  kind: "UNIVERSITY" | "BS_COLLEGE" | "FSC_COLLEGE";
}) {
  return <CampusLocationCard {...props} />;
}
