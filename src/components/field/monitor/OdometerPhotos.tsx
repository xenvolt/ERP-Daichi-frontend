"use client";

import { useEffect, useState } from "react";
import { Camera } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { apiFetch } from "@/lib/api";
import { km, time } from "./shared";

type Props = {
  reportId: string | null;
  hasOpening: boolean;
  hasClosing: boolean;
  opening?: number | null;
  closing?: number | null;
  openingAt?: string | null;
  closingAt?: string | null;
};

/** Opening and closing odometer photos side by side with the readings typed in. Click a photo to enlarge it. */
export function OdometerPhotos({ reportId, hasOpening, hasClosing, opening, closing, openingAt, closingAt }: Props) {
  const [photos, setPhotos] = useState<{ openingOdometerPhoto: string | null; closingOdometerPhoto: string | null } | null>(null);
  const [loading, setLoading] = useState(false);
  const [zoom, setZoom] = useState<{ src: string; title: string } | null>(null);

  useEffect(() => {
    setPhotos(null);
    if (!reportId || (!hasOpening && !hasClosing)) return;
    setLoading(true);
    apiFetch(`/api/daily-reports/${reportId}/photos`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setPhotos)
      .finally(() => setLoading(false));
  }, [reportId, hasOpening, hasClosing]);

  const travelled = opening != null && closing != null && closing >= opening ? closing - opening : null;
  const slots = [
    { title: "Start of day", reading: opening, at: openingAt, src: photos?.openingOdometerPhoto, has: hasOpening },
    { title: "End of day", reading: closing, at: closingAt, src: photos?.closingOdometerPhoto, has: hasClosing },
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {slots.map((s) => (
          <div key={s.title} className="space-y-2">
            <button
              type="button"
              disabled={!s.src}
              onClick={() => s.src && setZoom({ src: s.src, title: `${s.title} · ${s.reading ?? "no reading"}` })}
              className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg border bg-slate-50 enabled:hover:ring-2 enabled:hover:ring-emerald-300"
            >
              {s.src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.src} alt={`${s.title} odometer`} className="h-full w-full object-cover" />
              ) : (
                <span className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
                  <Camera className="h-5 w-5" />
                  {loading && s.has ? "Loading…" : "No photo"}
                </span>
              )}
            </button>
            <div className="text-sm">
              <p className="font-medium">{s.title}</p>
              <p className="tabular-nums text-muted-foreground">
                {s.reading != null ? s.reading.toLocaleString("en-IN") : "No reading"} {s.at ? `· ${time(s.at)}` : ""}
              </p>
            </div>
          </div>
        ))}
      </div>
      <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
        Travelled by odometer: <strong>{km(travelled)}</strong>
        {opening != null && closing != null && closing < opening ? " (closing reading is lower than opening; please check)" : ""}
      </p>
      <Dialog open={!!zoom} onOpenChange={(o) => !o && setZoom(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{zoom?.title}</DialogTitle>
          </DialogHeader>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {zoom ? <img src={zoom.src} alt={zoom.title} className="max-h-[75vh] w-full rounded-lg object-contain" /> : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
