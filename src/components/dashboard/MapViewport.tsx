"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

import type { DealSignal } from "@/types/dashboard";
import { DEFAULT_MAP_STYLE_URL, MOMENTUM_RESTORED_LABEL } from "@/lib/dashboard/mockPipeline";

type MapViewportProps = {
  deals: readonly DealSignal[];
  selectedDealId: string | null;
  completedIds: ReadonlySet<string>;
  onSelectDeal: (id: string) => void;
  onReturnToNationalView: () => void;
  importAnimationKey?: number;
};

/**
 * Builds the style URL Next.js inlined at compile time (`NEXT_PUBLIC_*`).
 * Optionally override or fix the MapTiler `key=` query via `NEXT_PUBLIC_MAPTILER_API_KEY`
 * (avoids typo'd keys when copying the long vector URL).
 */
function resolveMapStyleUrl(): string {
  const fallback = DEFAULT_MAP_STYLE_URL;
  const raw = (process.env.NEXT_PUBLIC_MAP_STYLE_URL ?? fallback).trim();
  const keyOverlay = process.env.NEXT_PUBLIC_MAPTILER_API_KEY?.trim();

  if (!raw.includes("api.maptiler.com")) return raw;

  try {
    const u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (keyOverlay) {
      u.searchParams.set("key", keyOverlay);
    }
    if (!u.searchParams.get("key") && typeof window !== "undefined") {
      console.warn(
        "[MapViewport] MapTiler URL is missing ?key=. Paste the full “Use vector style” URL from MapTiler Cloud, or set NEXT_PUBLIC_MAPTILER_API_KEY.",
      );
    }
    return u.toString();
  } catch {
    console.warn("[MapViewport] Invalid NEXT_PUBLIC_MAP_STYLE_URL — using demo fallback.");
    return fallback;
  }
}

const MAP_STYLE_URL = resolveMapStyleUrl();

function mapChromeFooterLabel(styleUrl: string): string {
  if (styleUrl.includes("api.maptiler.com")) {
    return "MapLibre · MapTiler vector · © OpenStreetMap (see corner attribution)";
  }
  if (styleUrl.includes("demotiles.maplibre.org")) {
    return "MapLibre · demo style · set NEXT_PUBLIC_MAP_STYLE_URL for MapTiler/production";
  }
  return "MapLibre · custom style URL";
}

const INITIAL_CENTER: [number, number] = [-98.5, 39.8];
const INITIAL_ZOOM = 3.45;

function markerWrapClass(
  selected: boolean,
  completed: boolean,
  urgency: DealSignal["urgency"],
) {
  const base =
    "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 outline-none transition-[box-shadow] duration-200 focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141c24] motion-reduce:transition-none";

  const selectedPulse = selected ? "dash-map-marker-selected-pulse" : "";

  const idle = completed
    ? "ring-2 ring-emerald-100 shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
    : urgency === "critical"
      ? "ring-2 ring-red-100 shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
      : urgency === "dueWindow"
        ? "ring-2 ring-amber-50 shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
        : "ring-2 ring-sky-100 shadow-[0_2px_10px_rgba(0,0,0,0.45)]";

  const selectedHalo =
    completed
      ? "ring-[3px] ring-emerald-100 shadow-[0_0_28px_rgba(52,211,153,0.55)]"
      : urgency === "critical"
        ? "ring-[3px] ring-red-50 shadow-[0_0_30px_rgba(248,113,113,0.78)]"
        : urgency === "dueWindow"
          ? "ring-[3px] ring-amber-50 shadow-[0_0_24px_rgba(251,191,36,0.58)]"
          : "ring-[3px] ring-sky-50 shadow-[0_0_24px_rgba(56,189,248,0.58)]";

  return [base, selectedPulse, selected ? selectedHalo : idle]
    .filter(Boolean)
    .join(" ");
}

function markerDotClass(
  selected: boolean,
  completed: boolean,
  urgency: DealSignal["urgency"],
): string {
  // IMPORTANT: do not apply transforms to the marker root element.
  // MapLibre writes `transform: translate(...)` onto it to position the marker.
  const core =
    "block size-[13px] rounded-full motion-reduce:!animate-none motion-safe:transition-[transform,box-shadow] duration-200 ease-out";
  const scale = selected
    ? "motion-safe:scale-[1.22] motion-reduce:scale-110"
    : "scale-100";
  if (completed) return `${core} bg-emerald-400`;
  switch (urgency) {
    case "critical":
      return `${core} ${scale} dash-map-pin-dot-critical bg-[#dc2626]`;
    case "dueWindow":
      return `${core} ${scale} dash-map-pin-dot-due bg-[#ca8a04]`;
    default:
      return `${core} ${scale} bg-[#0b6cff]`;
  }
}

export function MapViewport({
  deals,
  selectedDealId,
  completedIds,
  onSelectDeal,
  onReturnToNationalView,
  importAnimationKey,
}: MapViewportProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<Map<string, maplibregl.Marker>>(new Map());
  const onSelectRef = useRef(onSelectDeal);

  const [mapReady, setMapReady] = useState(false);
  const [currentZoom, setCurrentZoom] = useState(INITIAL_ZOOM);

  useEffect(() => {
    onSelectRef.current = onSelectDeal;
  }, [onSelectDeal]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const styleForLog = MAP_STYLE_URL.replace(/([?&]key=)[^&]+/i, "$1(redacted)");

    console.log("[MapViewport] Initializing MapLibre map", {
      container: el,
      styleUrl: styleForLog,
    });

    const map = new maplibregl.Map({
      container: el,
      style: MAP_STYLE_URL,
      center: INITIAL_CENTER,
      zoom: INITIAL_ZOOM,
      renderWorldCopies: false,
      maxBounds: [
        [-132, 22],
        [-64.5, 50.5],
      ] as maplibregl.LngLatBoundsLike,
      dragRotate: false,
      pitchWithRotate: false,
    });

    map.on("error", (evt: { error?: Error } & Record<string, unknown>) => {
      const inner = evt?.error;
      const message =
        inner instanceof Error
          ? inner.message
          : inner != null
            ? String(inner)
            : typeof evt.message === "string"
              ? evt.message
              : undefined;
      console.error("[MapViewport] Map error", message ?? evt, evt);
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

    map.on("load", () => {
      console.log("Map loaded");
      map.resize();
      map.dragRotate.disable();
      map.touchZoomRotate.disableRotation();
      mapRef.current = map;
      setMapReady(true);
      setCurrentZoom(map.getZoom());
    });

    map.on("zoomend", () => {
      setCurrentZoom(map.getZoom());
    });

    return () => {
      setMapReady(false);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return undefined;

    const markerRegistry = markersRef.current;
    markerRegistry.forEach((mk) => mk.remove());
    markerRegistry.clear();

    const shouldAnimateIn = Boolean(importAnimationKey);
    let i = 0;
    for (const deal of deals) {
      const wrap = document.createElement("button");
      wrap.type = "button";
      const finished = completedIds.has(deal.id);
      const selected = selectedDealId === deal.id;
      wrap.setAttribute(
        "aria-label",
        `${deal.property}, ${deal.cityState}. ${finished ? MOMENTUM_RESTORED_LABEL : deal.statusLabel}`,
      );
      wrap.className = markerWrapClass(
        selected,
        finished,
        deal.urgency,
      );

      const dot = document.createElement("span");
      dot.className = markerDotClass(selected, finished, deal.urgency);
      dot.setAttribute("aria-hidden", "true");

      if (shouldAnimateIn) {
        wrap.classList.add("dash-import-pin-fade");
        dot.classList.add("dash-import-pin-pop");
        const delayMs = Math.min(i * 18, 260);
        wrap.style.animationDelay = `${delayMs}ms`;
        dot.style.animationDelay = `${delayMs}ms`;
      }

      wrap.appendChild(dot);

      wrap.addEventListener("click", (e) => {
        e.stopPropagation();
        onSelectRef.current(deal.id);
      });

      const marker = new maplibregl.Marker({ element: wrap, anchor: "center" })
        .setLngLat([deal.lng, deal.lat])
        .addTo(map);

      markerRegistry.set(deal.id, marker);
      i += 1;
    }

    return () => {
      markerRegistry.forEach((mk) => mk.remove());
      markerRegistry.clear();
    };
  }, [deals, selectedDealId, completedIds, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !selectedDealId) return;
    const deal = deals.find((d) => d.id === selectedDealId);
    if (!deal) return;
    map.easeTo({
      center: [deal.lng, deal.lat],
      zoom: Math.max(map.getZoom(), 5.35),
      duration: 560,
      essential: true,
    });
  }, [selectedDealId, deals, mapReady]);

  const showNationalView =
    mapReady && (selectedDealId != null || currentZoom > INITIAL_ZOOM + 0.15);

  return (
    <div className="flex h-full min-h-0 min-w-0 w-full flex-1 flex-col overflow-hidden bg-[#0f141c] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
      <div className="relative h-full min-h-[600px] w-full flex-1">
        {showNationalView ? (
          <button
            type="button"
            onClick={() => {
              const map = mapRef.current;
              if (map) {
                map.easeTo({
                  center: INITIAL_CENTER,
                  zoom: INITIAL_ZOOM,
                  duration: 650,
                  essential: true,
                });
              }
              onReturnToNationalView();
            }}
            className="absolute left-3 top-3 z-[25] rounded-md border border-white/15 bg-black/35 px-3 py-1.5 text-[11px] font-semibold tracking-tight text-white backdrop-blur-md transition-[background-color,border-color] hover:border-white/25 hover:bg-black/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f141c] motion-reduce:transition-none"
          >
            National View
          </button>
        ) : null}
        <div
          ref={containerRef}
          className="absolute inset-0 h-full w-full"
          style={{ width: "100%", height: "100%" }}
        />

        {mapReady && deals.length === 0 ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-[18] flex items-center justify-center px-6"
          >
            <div className="rounded-lg border border-white/10 bg-black/40 px-5 py-4 text-center backdrop-blur-md">
              <p className="text-[13px] font-semibold tracking-tight text-white">
                No properties loaded
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-white/70">
                Import a CSV to begin tracking your pipeline
              </p>
            </div>
          </div>
        ) : null}

        {!mapReady ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,#1a2433_24%,transparent_48%,#131b26_72%),#0f141c]"
          >
            <div className="absolute inset-[28%] rounded-md border border-white/[0.06] bg-[#151d2a]" />
            <p className="absolute bottom-12 left-4 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-400">
              Initializing map…
            </p>
          </div>
        ) : null}
      </div>

      <p className="relative z-[1] border-t border-black/35 bg-black/40 px-3 py-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.11em] leading-snug text-slate-500 normal-case">
        {mapChromeFooterLabel(MAP_STYLE_URL)}
      </p>
    </div>
  );
}
