"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Spinner, Stat, km, rupees, shiftDay } from "./shared";

type Day = {
  date: string;
  workingDay: boolean;
  hasActivity: boolean;
  hasClosing: boolean;
  plannedPlaces: number;
  visitedPlaces: number;
  salesTarget: number;
  salesAchievement: number;
  collectionTarget: number;
  collectionAchievement: number;
  gpsPoints: number;
  gpsKm: number;
  odometerKm: number | null;
  gaps: number;
  visits: number;
  orders: number;
  orderValue: number;
  promotions: number;
  newDealers: number;
};

type Perf = {
  from: string;
  to: string;
  days: Day[];
  totals: {
    workingDays: number;
    daysWorked: number;
    activityReports: number;
    closingReports: number;
    odometerKm: number;
    gpsKm: number;
    visits: number;
    orders: number;
    orderValue: number;
    promotions: number;
    newDealers: number;
    salesTarget: number;
    salesAchievement: number;
    collectionTarget: number;
    collectionAchievement: number;
    gaps: number;
  };
  score: number | null;
  scoreParts: { key: string; label: string; weight: number; value: number | null; detail: string }[];
};

const dayLabel = (d: string) => new Date(`${d}T12:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
const weekday = (d: string) => new Date(`${d}T12:00:00+05:30`).toLocaleDateString("en-IN", { weekday: "short", timeZone: "Asia/Kolkata" });

/** Performance over a date range: a score out of 100 with its breakdown, totals, daily charts and a day-by-day table. */
export function PerformanceView({ userId, today, onOpenDay }: { userId: string; today: string; onOpenDay: (date: string) => void }) {
  const [from, setFrom] = useState(shiftDay(today, -29));
  const [to, setTo] = useState(today);
  const [data, setData] = useState<Perf | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setData(null);
    setError(null);
    apiFetch(`/api/field-monitor/people/${userId}/performance?from=${from}&to=${to}`)
      .then(async (r) => {
        const body = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(body.error || "Could not load performance");
        setData(body);
      })
      .catch((e) => setError(e.message));
  }, [userId, from, to]);

  const presets = [
    { label: "Last 7 days", from: shiftDay(today, -6) },
    { label: "Last 30 days", from: shiftDay(today, -29) },
    { label: "This month", from: `${today.slice(0, 8)}01` },
    { label: "Last 90 days", from: shiftDay(today, -89) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-2">
        {presets.map((p) => (
          <Button key={p.label} size="sm" variant={from === p.from && to === today ? "default" : "outline"} onClick={() => (setFrom(p.from), setTo(today))}>
            {p.label}
          </Button>
        ))}
        <div className="flex items-center gap-2">
          <Input type="date" value={from} max={to} onChange={(e) => e.target.value && setFrom(e.target.value)} className="h-9 w-40" aria-label="From" />
          <span className="text-muted-foreground">to</span>
          <Input type="date" value={to} min={from} max={today} onChange={(e) => e.target.value && setTo(e.target.value)} className="h-9 w-40" aria-label="To" />
        </div>
      </div>

      {error ? (
        <p className="py-10 text-center text-red-700">{error}</p>
      ) : !data ? (
        <Spinner />
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-3">
            <ScoreCard score={data.score} parts={data.scoreParts} />
            <div className="grid grid-cols-2 gap-3 lg:col-span-2 md:grid-cols-3">
              <Stat label="Days worked" value={`${data.totals.daysWorked}/${data.totals.workingDays}`} sub="Working days, Sundays off" />
              <Stat label="Reports" value={`${data.totals.activityReports + data.totals.closingReports}/${data.totals.workingDays * 2}`} sub={`${data.totals.activityReports} plans · ${data.totals.closingReports} closings`} />
              <Stat label="Distance" value={km(data.totals.odometerKm)} sub={`Odometer · GPS ${km(data.totals.gpsKm)}`} />
              <Stat label="Visits" value={data.totals.visits} sub={`${data.totals.newDealers} new dealers`} />
              <Stat label="Orders" value={data.totals.orders} sub={rupees(data.totals.orderValue)} />
              <Stat label="Promotions" value={data.totals.promotions} sub={`${data.totals.gaps} location gaps`} />
              <Stat
                label="Sales"
                value={rupees(data.totals.salesAchievement)}
                sub={data.totals.salesTarget ? `${Math.round((data.totals.salesAchievement / data.totals.salesTarget) * 100)}% of ${rupees(data.totals.salesTarget)}` : "No target set"}
              />
              <Stat
                label="Collection"
                value={rupees(data.totals.collectionAchievement)}
                sub={data.totals.collectionTarget ? `${Math.round((data.totals.collectionAchievement / data.totals.collectionTarget) * 100)}% of ${rupees(data.totals.collectionTarget)}` : "No target set"}
              />
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <BarChart title="Sales achieved vs target" days={data.days} value={(d) => d.salesAchievement} target={(d) => d.salesTarget} format={rupees} onOpenDay={onOpenDay} />
            <BarChart title="Distance travelled (odometer, else GPS)" days={data.days} value={(d) => d.odometerKm ?? d.gpsKm} format={km} onOpenDay={onOpenDay} />
          </div>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Day by day</CardTitle>
              <p className="text-xs text-muted-foreground">Click a day to open its route, reports and photos.</p>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Closing</TableHead>
                    <TableHead className="text-right">Km</TableHead>
                    <TableHead className="text-right">Visits</TableHead>
                    <TableHead className="text-right">Orders</TableHead>
                    <TableHead className="text-right">Sales / target</TableHead>
                    <TableHead className="text-right">Promos</TableHead>
                    <TableHead className="text-right">Gaps</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...data.days].reverse().map((d) => (
                    <TableRow key={d.date} className={cn("cursor-pointer", !d.workingDay && "bg-slate-50 text-muted-foreground")} onClick={() => onOpenDay(d.date)}>
                      <TableCell className="whitespace-nowrap">
                        {dayLabel(d.date)} <span className="text-xs text-muted-foreground">{weekday(d.date)}</span>
                      </TableCell>
                      <TableCell>{mark(d.hasActivity, d.workingDay)}</TableCell>
                      <TableCell>{mark(d.hasClosing, d.workingDay)}</TableCell>
                      <TableCell className="text-right tabular-nums">{d.odometerKm ?? (d.gpsKm ? `${d.gpsKm}*` : "—")}</TableCell>
                      <TableCell className="text-right tabular-nums">{d.visits || "—"}</TableCell>
                      <TableCell className="text-right tabular-nums">{d.orders ? `${d.orders} · ${rupees(d.orderValue)}` : "—"}</TableCell>
                      <TableCell className="text-right tabular-nums">{d.salesTarget || d.salesAchievement ? `${rupees(d.salesAchievement)} / ${rupees(d.salesTarget)}` : "—"}</TableCell>
                      <TableCell className="text-right tabular-nums">{d.promotions || "—"}</TableCell>
                      <TableCell className={cn("text-right tabular-nums", d.gaps > 0 && "text-red-600")}>{d.gaps || "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <p className="mt-2 text-xs text-muted-foreground">* GPS distance, shown when there was no odometer reading.</p>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function mark(done: boolean, working: boolean) {
  if (done) return <span className="text-emerald-700">✓</span>;
  return working ? <span className="text-red-600">Missing</span> : <span>Off</span>;
}

function ScoreCard({ score, parts }: { score: number | null; parts: Perf["scoreParts"] }) {
  const tone = score == null ? "text-slate-500" : score >= 75 ? "text-emerald-700" : score >= 50 ? "text-amber-600" : "text-red-600";
  const verdict = score == null ? "Not enough data" : score >= 75 ? "Good" : score >= 50 ? "Needs attention" : "Poor";
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Performance score</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-baseline gap-2">
          <span className={cn("text-5xl font-bold tabular-nums", tone)}>{score ?? "—"}</span>
          <span className="text-muted-foreground">/ 100</span>
          <span className={cn("ml-auto text-sm font-medium", tone)}>{verdict}</span>
        </div>
        <div className="space-y-3">
          {parts.map((p) => (
            <div key={p.key}>
              <div className="flex justify-between text-sm">
                <span>
                  {p.label} <span className="text-xs text-muted-foreground">({p.weight} pts)</span>
                </span>
                <span className="tabular-nums">{p.value == null ? "—" : `${Math.round(p.value * p.weight)}`}</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-emerald-600" style={{ width: `${(p.value ?? 0) * 100}%` }} />
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">{p.detail}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">Parts with no target are left out and the rest are scaled to 100. Over-achievement counts as 100%.</p>
      </CardContent>
    </Card>
  );
}

function BarChart({
  title,
  days,
  value,
  target,
  format,
  onOpenDay,
}: {
  title: string;
  days: Day[];
  value: (d: Day) => number;
  target?: (d: Day) => number;
  format: (v: number) => string;
  onOpenDay: (date: string) => void;
}) {
  const max = Math.max(1, ...days.map((d) => Math.max(value(d), target ? target(d) : 0)));
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex h-44 items-end gap-[2px]">
          {days.map((d) => {
            const v = value(d);
            const t = target ? target(d) : 0;
            return (
              <button
                key={d.date}
                type="button"
                onClick={() => onOpenDay(d.date)}
                title={`${dayLabel(d.date)}: ${format(v)}${t ? ` of ${format(t)}` : ""}`}
                className="relative flex h-full flex-1 items-end justify-center rounded-sm hover:bg-slate-50"
              >
                {t > 0 && <span className="absolute w-full border-t-2 border-dashed border-slate-400" style={{ bottom: `${(t / max) * 100}%` }} />}
                <span
                  className={cn("w-full rounded-t-sm", !d.workingDay ? "bg-slate-200" : t && v >= t ? "bg-emerald-600" : "bg-emerald-400")}
                  style={{ height: `${(v / max) * 100}%`, minHeight: v > 0 ? 2 : 0 }}
                />
              </button>
            );
          })}
        </div>
        <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
          <span>{days[0] ? dayLabel(days[0].date) : ""}</span>
          {target ? <span>- - - target</span> : null}
          <span>{days.length ? dayLabel(days[days.length - 1].date) : ""}</span>
        </div>
      </CardContent>
    </Card>
  );
}
