"use client";

import "leaflet/dist/leaflet.css";

import L from "leaflet";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MapPin, Navigation } from "lucide-react";

import { formatCoordinates, googleMapsDirectionsUrl } from "@/data/kpk-campus-coordinates";

interface CampusLocationCardProps {
  slug: string;
  name: string;
  lat: number;
  lng: number;
  address: string;
  transitNote: string;
  kind: "UNIVERSITY" | "BS_COLLEGE" | "FSC_COLLEGE";
}

function getTheme(): "light" | "dark" {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

const TILES = {
  light: { url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' },
  dark: { url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' },
} as const;

export function CampusLocationCard({ slug, name, lat, lng, address, transitNote, kind }: CampusLocationCardProps) {
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    setTheme(getTheme());
    const onTheme = () => setTheme(getTheme());
    window.addEventListener("xmerit-theme-change", onTheme);
    const obs = new MutationObserver(onTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => { window.removeEventListener("xmerit-theme-change", onTheme); obs.disconnect(); };
  }, []);

  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;
    const map = L.map(mapElRef.current, { zoomControl: false, scrollWheelZoom: false, dragging: true, attributionControl: false }).setView([lat, lng], 15);
    mapRef.current = map;
    tileRef.current = L.tileLayer(TILES[theme].url, { maxZoom: 19 }).addTo(map);
    const bg = kind === "UNIVERSITY" ? "#DC2626" : kind === "BS_COLLEGE" ? "#111214" : "#FFFFFF";
    const fg = kind === "FSC_COLLEGE" ? "#111214" : "#FFFFFF";
    const icon = L.divIcon({
      className: "",
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      html: `<div style="width:30px;height:30px;display:flex;align-items:center;justify-content:center;border-radius:10px 10px 10px 2px;transform:rotate(-45deg);background:${bg};color:${fg};border:2px solid #DC2626;box-shadow:0 4px 12px rgba(0,0,0,0.25);font-family:ui-monospace,monospace;font-weight:800;font-size:9px;"><span style="transform:rotate(45deg);">${kind === "UNIVERSITY" ? "U" : kind === "BS_COLLEGE" ? "C" : "F"}</span></div>`,
    });
    L.marker([lat, lng], { icon }).addTo(map);
    return () => { map.remove(); mapRef.current = null; tileRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lng, kind]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileRef.current) tileRef.current.remove();
    tileRef.current = L.tileLayer(TILES[theme].url, { maxZoom: 19 }).addTo(map);
  }, [theme]);

  return (
    <div className="overflow-hidden rounded-[14px] border border-[#E2E4E8] bg-white dark:border-[#282C32] dark:bg-[#17191C]">
      <div className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#DC2626]">Campus Location</p>
        <p className="mt-1 text-[13px] font-semibold text-ink">{name}</p>
      </div>
      <div ref={mapElRef} className="h-[220px] w-full" />
      <div className="space-y-2 px-4 py-4">
        <p className="text-[12px] text-body"><MapPin className="mr-1.5 inline h-3.5 w-3.5 text-[#DC2626]" />{address}</p>
        <p className="text-[12px] text-body">{transitNote}</p>
        <p className="font-mono text-[11px] tabular-nums text-body">{formatCoordinates(lat, lng)}</p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Link href={`/map?focus=${encodeURIComponent(slug)}`} className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] bg-white px-3 py-2 text-[11px] font-semibold text-ink hover:bg-[#FAFAFA] dark:border-[#282C32] dark:bg-[#111214]">Open on KPK Map →</Link>
          <a href={googleMapsDirectionsUrl(lat, lng)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#DC2626] px-3 py-2 text-[11px] font-semibold text-white hover:bg-[#B91C1C]">
            <Navigation className="h-3.5 w-3.5" /> Turn-by-Turn Directions ↗
          </a>
        </div>
      </div>
    </div>
  );
}
