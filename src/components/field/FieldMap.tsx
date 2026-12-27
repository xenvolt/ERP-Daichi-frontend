"use client";

import { useEffect, useRef } from "react";

export type MapPoint = {
  lat: number;
  lng: number;
  label?: string;
  color?: string;
};

type Props = {
  points: MapPoint[];
  trail?: boolean;
  height?: number;
  /** Extra pins drawn on top and not joined into the trail, for example dealer visits. */
  markers?: MapPoint[];
};

/**
 * Lightweight OSM map (no extra npm map SDK). Loads Leaflet from CDN only when rendered.
 */
export function FieldMap({ points, trail = false, height = 360, markers = [] }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  // Rebuild the map only when what it shows changes, not on every parent render.
  const signature = JSON.stringify([points, markers, trail]);

  useEffect(() => {
    const el = ref.current;
    if (!el || points.length + markers.length === 0) return;
    let map: any;
    let cancelled = false;

    const cssId = "leaflet-cdn-css";
    if (!document.getElementById(cssId)) {
      const link = document.createElement("link");
      link.id = cssId;
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    const start = async () => {
      const L = await loadLeaflet();
      if (cancelled || !ref.current) return;
      const first = points[0] || markers[0];
      map = L.map(ref.current).setView([first.lat, first.lng], 12);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
      }).addTo(map);
      const latlngs = points.map((p) => [p.lat, p.lng] as [number, number]);
      points.forEach((p, i) => {
        L.circleMarker([p.lat, p.lng], {
          radius: i === points.length - 1 ? 8 : 5,
          color: p.color || "#047857",
          fillOpacity: 0.85,
        })
          .addTo(map)
          .bindPopup(p.label || `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`);
      });
      if (trail && latlngs.length > 1) {
        L.polyline(latlngs, { color: "#047857", weight: 3 }).addTo(map);
      }
      markers.forEach((m) => {
        L.circleMarker([m.lat, m.lng], { radius: 10, color: "#ffffff", weight: 2, fillColor: m.color || "#2563eb", fillOpacity: 1 })
          .addTo(map)
          .bindPopup(m.label || `${m.lat.toFixed(5)}, ${m.lng.toFixed(5)}`);
      });
      const bounds = [...latlngs, ...markers.map((m) => [m.lat, m.lng] as [number, number])];
      map.fitBounds(bounds, { padding: [24, 24], maxZoom: 14, animate: false });
    };

    void start();
    return () => {
      cancelled = true;
      map?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  if (points.length + markers.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-lg border bg-muted/40 text-sm text-muted-foreground" style={{ height }}>
        No location points yet
      </div>
    );
  }

  return <div ref={ref} className="overflow-hidden rounded-lg border" style={{ height }} />;
}

function loadLeaflet(): Promise<any> {
  const w = window as typeof window & { L?: any };
  if (w.L) return Promise.resolve(w.L);
  return new Promise((resolve, reject) => {
    const existing = document.getElementById("leaflet-cdn-js") as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve((window as any).L));
      return;
    }
    const script = document.createElement("script");
    script.id = "leaflet-cdn-js";
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => resolve((window as any).L);
    script.onerror = reject;
    document.body.appendChild(script);
  });
}
