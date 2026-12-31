"use client";

import "leaflet/dist/leaflet.css";

import L from "leaflet";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Building2, Crosshair, GraduationCap, MapPin, Navigation, Search, School } from "lucide-react";

import { CAMPUS_COORDINATES, formatCoordinates, googleMapsDirectionsUrl, haversineKm } from "@/data/kpk-campus-coordinates";
import { cn, formatPkr } from "@/lib/format";

export type CampusMapKind = "UNIVERSITY" | "BS_COLLEGE" | "FSC_COLLEGE";

export interface CampusMapPoint {
  slug: string;
  name: string;
  shortName: string;
  kind: CampusMapKind;
  sector: string;
  district: string;
  address: string;
  transitNote: string;
  areaLabel: string;
  lat: number;
  lng: number;
  href: string;
  programmeCount: number;
  lowestFee: number | null;
  hasHostel: boolean;
  applyUrl: string;
}

const TILES = {
  light: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },
  dark: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },
} as const;

const REGION_PRESETS: Array<{ label: string; center: [number, number]; zoom: number; match?: (p: CampusMapPoint) => boolean }> = [
  { label: "All KPK", center: [34.0, 72.2], zoom: 7 },
  { label: "Peshawar University Rd", center: [34.0065, 71.4875], zoom: 14, match: (p) => p.areaLabel.includes("University Road") || p.areaLabel === "Peshawar University Town" },
  { label: "Hayatabad", center: [33.9785, 71.4360], zoom: 13, match: (p) => p.areaLabel === "Hayatabad" },
  { label: "Mardan", center: [34.1985, 72.0350], zoom: 12, match: (p) => p.district === "Mardan" || p.district === "Swabi" || p.district === "Charsadda" || p.district === "Nowshera" },
  { label: "Abbottabad", center: [34.1500, 73.2200], zoom: 11, match: (p) => ["Abbottabad", "Haripur", "Mansehra"].includes(p.district) },
  { label: "Swat", center: [34.7800, 72.3450], zoom: 10, match: (p) => ["Swat", "Upper Dir", "Lower Dir", "Malakand", "Chitral", "Buner", "Shangla"].includes(p.district) },
  { label: "D.I. Khan", center: [31.8300, 70.9000], zoom: 11, match: (p) => ["D.I. Khan", "Bannu", "Lakki Marwat", "Karak", "Kohat", "Kohat / FR Kohat"].includes(p.district) },
];

function kindLabel(kind: CampusMapKind) {
  if (kind === "UNIVERSITY") return "University";
  if (kind === "BS_COLLEGE") return "BS College";
  return "FSc College";
}

function kindColor(kind: CampusMapKind) {
  if (kind === "UNIVERSITY") return { bg: "#DC2626", fg: "#FFFFFF", ring: "#7F1D1D" };
  if (kind === "BS_COLLEGE") return { bg: "#111214", fg: "#FFFFFF", ring: "#DC2626" };
  return { bg: "#FFFFFF", fg: "#111214", ring: "#DC2626" };
}

function makeIcon(point: CampusMapPoint, active: boolean) {
  const c = kindColor(point.kind);
  const size = active ? 38 : 30;
  const font = active ? 11 : 9;
  const border = active ? 2.5 : 2;
  const shadow = active ? "0 6px 18px rgba(220,38,38,0.35)" : "0 2px 8px rgba(0,0,0,0.25)";
  const label = point.kind === "UNIVERSITY" ? "U" : point.kind === "BS_COLLEGE" ? "C" : "F";
  return L.divIcon({
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2)],
    html: `<div style="width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;border-radius:10px 10px 10px 2px;transform:rotate(-45deg);background:${c.bg};color:${c.fg};border:${border}px solid ${c.ring};box-shadow:${shadow};font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:800;font-size:${font}px;letter-spacing:0.02em;"><span style="transform:rotate(45deg);">${label}</span></div>`,
  });
}

function getTheme(): "light" | "dark" {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function CampusMapExplorer({ points }: { points: CampusMapPoint[] }) {
  const searchParams = useSearchParams();
  const focusSlug = searchParams.get("focus") || "";

  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<"ALL" | CampusMapKind>("ALL");
  const [sectorFilter, setSectorFilter] = useState("ALL");
  const [districtFilter, setDistrictFilter] = useState("ALL");
  const [hostelOnly, setHostelOnly] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState<string>(focusSlug);
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [locError, setLocError] = useState<string | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const mapRef = useRef<L.Map | null>(null);
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const pointId = (p: CampusMapPoint) => `${p.kind}:${p.slug}`;

  useEffect(() => {
    setTheme(getTheme());
    const onTheme = () => setTheme(getTheme());
    window.addEventListener("xmerit-theme-change", onTheme);
    const obs = new MutationObserver(onTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => { window.removeEventListener("xmerit-theme-change", onTheme); obs.disconnect(); };
  }, []);

  const districts = useMemo(() => ["ALL", ...Array.from(new Set(points.map((p) => p.district))).sort()], [points]);
  const sectors = useMemo(() => ["ALL", ...Array.from(new Set(points.map((p) => p.sector))).sort()], [points]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return points.filter((p) => {
      if (kindFilter !== "ALL" && p.kind !== kindFilter) return false;
      if (sectorFilter !== "ALL" && p.sector !== sectorFilter) return false;
      if (districtFilter !== "ALL" && p.district !== districtFilter) return false;
      if (hostelOnly && !p.hasHostel) return false;
      if (!q) return true;
      const hay = `${p.name} ${p.shortName} ${p.district} ${p.address} ${p.areaLabel} ${p.transitNote} ${p.sector}`.toLowerCase();
      return hay.includes(q);
    });
  }, [points, query, kindFilter, sectorFilter, districtFilter, hostelOnly]);

  const selected = useMemo(() => points.find((p) => p.slug === selectedSlug || `${p.kind}:${p.slug}` === selectedSlug) ?? filtered[0] ?? points[0] ?? null, [points, filtered, selectedSlug]);

  const pointsWithDistance = useMemo(() => {
    const base = filtered.map((p) => ({
      ...p,
      distanceKm: userPos ? haversineKm(userPos.lat, userPos.lng, p.lat, p.lng) : null,
    }));
    if (userPos) base.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
    return base;
  }, [filtered, userPos]);

  // init map
  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;
    const map = L.map(mapElRef.current, { zoomControl: true, scrollWheelZoom: true }).setView([34.0, 72.2], 7);
    mapRef.current = map;
    tileRef.current = L.tileLayer(TILES[theme].url, { attribution: TILES[theme].attribution, maxZoom: 19 }).addTo(map);
    return () => { map.remove(); mapRef.current = null; tileRef.current = null; markersRef.current.clear(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // theme tile swap
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileRef.current) tileRef.current.remove();
    tileRef.current = L.tileLayer(TILES[theme].url, { attribution: TILES[theme].attribution, maxZoom: 19 }).addTo(map);
  }, [theme]);

  // markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const existing = markersRef.current;
    const wanted = new Set(filtered.map((p) => pointId(p)));
    for (const [id, marker] of existing) {
      if (!wanted.has(id)) { marker.remove(); existing.delete(id); }
    }
    for (const p of filtered) {
      const id = pointId(p);
      const active = p.slug === selectedSlug || id === selectedSlug;
      const icon = makeIcon(p, active);
      const prev = existing.get(id);
      if (prev) {
        prev.setIcon(icon);
        prev.setZIndexOffset(active ? 1000 : 0);
      } else {
        const m = L.marker([p.lat, p.lng], { icon }).addTo(map);
        m.on("click", () => {
          setSelectedSlug(p.slug);
          map.flyTo([p.lat, p.lng], 15, { duration: 0.8 });
        });
        existing.set(id, m);
      }
    }
  }, [filtered, selectedSlug]);

  // focus from URL or selection
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selected) return;
    if (focusSlug && (selected.slug === focusSlug || `${selected.kind}:${selected.slug}` === focusSlug)) {
      map.flyTo([selected.lat, selected.lng], 15, { duration: 0.8 });
    }
  }, [focusSlug, selected]);

  function flyToPoint(p: CampusMapPoint) {
    setSelectedSlug(p.slug);
    mapRef.current?.flyTo([p.lat, p.lng], 15, { duration: 0.8 });
  }

  function locateMe() {
    setLocError(null);
    if (!navigator.geolocation) { setLocError("Geolocation is not supported on this device."); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserPos(next);
        mapRef.current?.flyTo([next.lat, next.lng], 11, { duration: 0.8 });
      },
      () => setLocError("Location permission denied or unavailable."),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }

  function jumpRegion(preset: (typeof REGION_PRESETS)[number]) {
    mapRef.current?.flyTo(preset.center, preset.zoom, { duration: 0.7 });
    if (preset.match) {
      const first = points.find(preset.match);
      if (first) setSelectedSlug(first.slug);
    }
  }

  const selectedDistance = selected && userPos ? haversineKm(userPos.lat, userPos.lng, selected.lat, selected.lng) : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#DC2626]">KPK Campus Map</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">Exact campus locations across Khyber Pakhtunkhwa</h1>
          <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-body">
            Explore real campus pins for universities, BS colleges, and FSc colleges. Fly to a campus, check address/transit, and open turn-by-turn directions.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={locateMe} className="inline-flex items-center gap-2 rounded-[8px] border border-[#E2E4E8] bg-white px-3.5 py-2 text-[12px] font-semibold text-ink hover:bg-[#FAFAFA] dark:border-[#282C32] dark:bg-[#17191C] dark:hover:bg-[#1F2226]">
            <Crosshair className="h-4 w-4 text-[#DC2626]" /> Near Me (Locate)
          </button>
          {locError ? <span className="text-[11px] text-[#B91C1C]">{locError}</span> : null}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {REGION_PRESETS.map((r) => (
          <button key={r.label} type="button" onClick={() => jumpRegion(r)} className="rounded-full border border-[#E2E4E8] bg-white px-3 py-1.5 text-[11px] font-semibold text-body hover:border-[#DC2626]/40 hover:text-[#DC2626] dark:border-[#282C32] dark:bg-[#17191C] dark:hover:border-[#DC2626]/40">
            {r.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-4">
          <div className="rounded-[14px] border border-[#E2E4E8] bg-white p-4 dark:border-[#282C32] dark:bg-[#17191C]">
            <div className="space-y-3">
              <label className="block">
                <span className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Search campus / road / city</span>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-body/60" />
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="CECOS, University Road, Hayatabad..." className="field-input pl-9" />
                </div>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Type</span>
                  <select className="field-input" value={kindFilter} onChange={(e) => setKindFilter(e.target.value as "ALL" | CampusMapKind)}>
                    <option value="ALL">All</option>
                    <option value="UNIVERSITY">Universities</option>
                    <option value="BS_COLLEGE">BS Colleges</option>
                    <option value="FSC_COLLEGE">FSc Colleges</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Sector</span>
                  <select className="field-input" value={sectorFilter} onChange={(e) => setSectorFilter(e.target.value)}>
                    {sectors.map((s) => <option key={s} value={s}>{s === "ALL" ? "All sectors" : s}</option>)}
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">District</span>
                  <select className="field-input" value={districtFilter} onChange={(e) => setDistrictFilter(e.target.value)}>
                    {districts.map((d) => <option key={d} value={d}>{d === "ALL" ? "All districts" : d}</option>)}
                  </select>
                </label>
                <label className="flex items-end gap-2 pb-2 text-[12px] font-medium text-body">
                  <input type="checkbox" checked={hostelOnly} onChange={(e) => setHostelOnly(e.target.checked)} className="h-4 w-4 accent-[#DC2626]" />
                  Hostel available
                </label>
              </div>
              <div className="flex flex-wrap gap-2 text-[10px]">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E4E8] px-2.5 py-1 dark:border-[#282C32]"><span className="h-2 w-2 rounded-sm bg-[#DC2626]" />University</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E4E8] px-2.5 py-1 dark:border-[#282C32]"><span className="h-2 w-2 rounded-sm bg-[#111214] dark:bg-[#F9FAFB]" />BS College</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E4E8] px-2.5 py-1 dark:border-[#282C32]"><span className="h-2 w-2 rounded-sm border border-[#DC2626] bg-white" />FSc College</span>
                <span className="ml-auto font-mono text-body">{pointsWithDistance.length} shown</span>
              </div>
            </div>
          </div>

          <div className="max-h-[42vh] overflow-y-auto rounded-[14px] border border-[#E2E4E8] bg-white dark:border-[#282C32] dark:bg-[#17191C] lg:max-h-[62vh]">
            {pointsWithDistance.map((p) => (
              <button
                key={`${p.kind}:${p.slug}`}
                type="button"
                onClick={() => flyToPoint(p)}
                className={cn("flex w-full items-start gap-3 border-b border-[#E2E4E8] px-4 py-3 text-left last:border-b-0 hover:bg-[#FAFAFA] dark:border-[#282C32] dark:hover:bg-[#1A1C1F]", (selectedSlug === p.slug || selectedSlug === `${p.kind}:${p.slug}`) && "bg-[#FEF2F2] dark:bg-[#1F1414]")}
              >
                <span className={cn("mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] border", p.kind === "UNIVERSITY" ? "border-[#DC2626]/30 bg-[#DC2626]/10 text-[#DC2626]" : p.kind === "BS_COLLEGE" ? "border-[#111214]/20 bg-[#111214]/5 text-ink dark:border-white/15 dark:bg-white/5" : "border-[#DC2626]/20 bg-white text-ink dark:bg-[#111214]")}> 
                  {p.kind === "UNIVERSITY" ? <GraduationCap className="h-3.5 w-3.5" /> : p.kind === "BS_COLLEGE" ? <Building2 className="h-3.5 w-3.5" /> : <School className="h-3.5 w-3.5" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[12px] font-semibold text-ink">{p.shortName || p.name}</p>
                    {p.distanceKm !== null ? <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#DC2626]">{p.distanceKm.toFixed(1)} km</span> : null}
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-body">{p.name}</p>
                  <p className="mt-1 font-mono text-[10px] text-body/80">{p.areaLabel} · {p.district}</p>
                </div>
              </button>
            ))}
            {pointsWithDistance.length === 0 ? <div className="px-4 py-10 text-center text-[13px] text-body">No campuses match this filter.</div> : null}
          </div>
        </div>

        <div className="space-y-3 lg:col-span-8">
          <div className="relative overflow-hidden rounded-[10px] border border-[#E2E4E8] dark:border-[#282C32]">
            <div ref={mapElRef} className="h-[55vh] min-h-[360px] w-full lg:h-[72vh]" />
          </div>

          {selected ? (
            <div className="rounded-[14px] border border-[#E2E4E8] bg-white p-4 dark:border-[#282C32] dark:bg-[#17191C]">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-[5px] border border-[#DC2626]/20 bg-[#DC2626]/[0.06] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#DC2626]">{kindLabel(selected.kind)}</span>
                    <span className="rounded-[5px] border border-[#E2E4E8] px-2 py-0.5 font-mono text-[10px] text-body dark:border-[#282C32]">{selected.sector}</span>
                    <span className="rounded-[5px] border border-[#E2E4E8] px-2 py-0.5 font-mono text-[10px] text-body dark:border-[#282C32]">{selected.district}</span>
                    {selected.hasHostel ? <span className="rounded-[5px] border border-[#E2E4E8] px-2 py-0.5 font-mono text-[10px] text-body dark:border-[#282C32]">Hostel</span> : null}
                  </div>
                  <h2 className="mt-2 text-lg font-extrabold tracking-[-0.02em] text-ink">{selected.name}</h2>
                  <p className="mt-1 text-[13px] text-body"><MapPin className="mr-1 inline h-3.5 w-3.5 text-[#DC2626]" />{selected.address}</p>
                  <p className="mt-1 text-[12px] text-body">{selected.transitNote}</p>
                  <p className="mt-2 font-mono text-[11px] tabular-nums text-body">{formatCoordinates(selected.lat, selected.lng)}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 md:min-w-[260px]">
                  <div className="rounded-[10px] border border-[#E2E4E8] bg-[#FAFAFA] p-3 dark:border-[#282C32] dark:bg-[#111214]">
                    <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-body">Lowest fee</p>
                    <p className="mt-1 text-[14px] font-bold tabular-nums text-ink">{selected.lowestFee ? formatPkr(selected.lowestFee) : "—"}</p>
                  </div>
                  <div className="rounded-[10px] border border-[#E2E4E8] bg-[#FAFAFA] p-3 dark:border-[#282C32] dark:bg-[#111214]">
                    <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-body">Programmes</p>
                    <p className="mt-1 text-[14px] font-bold tabular-nums text-ink">{selected.programmeCount || "—"}</p>
                  </div>
                  {selectedDistance !== null ? (
                    <div className="col-span-2 rounded-[10px] border border-[#DC2626]/15 bg-[#FEF2F2] p-3 dark:bg-[#1A1212]">
                      <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#DC2626]">Distance from you</p>
                      <p className="mt-1 text-[14px] font-bold tabular-nums text-ink">{selectedDistance.toFixed(1)} km</p>
                    </div>
                  ) : null}
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={selected.href} className="inline-flex items-center gap-2 rounded-[8px] bg-[#DC2626] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#B91C1C]">View Full Profile →</Link>
                <a href={googleMapsDirectionsUrl(selected.lat, selected.lng)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-[8px] border border-[#E2E4E8] bg-white px-4 py-2 text-[12px] font-semibold text-ink hover:bg-[#FAFAFA] dark:border-[#282C32] dark:bg-[#111214]">
                  <Navigation className="h-3.5 w-3.5 text-[#DC2626]" /> Google Maps Directions ↗
                </a>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
