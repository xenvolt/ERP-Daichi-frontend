"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, ChevronLeft, ChevronRight, Eye, EyeOff, MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FieldMap } from "@/components/field/FieldMap";
import { Avatar, Chip, Progress, Spinner, Stat, km, rupees, shiftDay, time, type TeamRow } from "@/components/field/monitor/shared";
import { apiFetch } from "@/lib/api";
import { dateKeyIST } from "@/lib/dates-ist";

/** Admin: every salesperson's day at a glance. Click a person for their route, reports, photos and performance. */
export default function SalesTeamMonitorPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <SalesTeamMonitor />
    </Suspense>
  );
}

function SalesTeamMonitor() {
  const today = dateKeyIST();
  const [date, setDate] = useState(useSearchParams().get("date") || today);
  const [allRows, setRows] = useState<TeamRow[]>([]);
  const [query, setQuery] = useState("");
  const [showHidden, setShowHidden] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    apiFetch(`/api/field-monitor/team?date=${date}`)
      .then(async (r) => {
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(data.error || "Could not load the sales team");
        setRows(data.rows || []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [date]);

  // Hidden accounts (test logins, the Play reviewer) stay out of the totals, alerts and map.
  const rows = useMemo(() => allRows.filter((r) => !r.hidden), [allRows]);
  const hiddenCount = allRows.length - rows.length;
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = showHidden ? allRows : rows;
    return q ? list.filter((r) => `${r.name} ${r.zoneName} ${r.employeeId}`.toLowerCase().includes(q)) : list;
  }, [allRows, rows, query, showHidden]);

  async function setHidden(row: TeamRow, hidden: boolean) {
    if (hidden && !window.confirm(`Hide ${row.name} from the Sales team monitor? Use this for test or reviewer accounts. You can show them again later.`)) return;
    const res = await apiFetch(`/api/field-monitor/people/${row.id}/visibility`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hidden }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "Could not update");
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, hidden } : r)));
  }

  const isToday = date === today;
  const count = (f: (r: TeamRow) => boolean) => rows.filter(f).length;
  const noSignal = rows.filter((r) => r.noRecentPing);
  const noPlan = rows.filter((r) => r.status === "ACTIVE" && !r.activitySubmittedAt);
  const mapPoints = rows
    .filter((r) => r.lastLocation)
    .map((r) => ({
      lat: r.lastLocation!.latitude,
      lng: r.lastLocation!.longitude,
      label: `${r.name} · last seen ${time(r.lastSeenAt)}`,
      color: r.noRecentPing ? "#b91c1c" : "#047857",
    }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Sales team monitor</h1>
          <p className="text-muted-foreground">Where each salesperson went, what they reported, and how the day went</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" aria-label="Previous day" onClick={() => setDate(shiftDay(date, -1))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Input type="date" value={date} max={today} onChange={(e) => e.target.value && setDate(e.target.value)} className="w-44" />
          <Button variant="outline" size="icon" aria-label="Next day" disabled={isToday} onClick={() => setDate(shiftDay(date, 1))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          {!isToday && (
            <Button variant="ghost" onClick={() => setDate(today)}>
              Today
            </Button>
          )}
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <Card>
          <CardContent className="py-10 text-center text-red-700">{error}</CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <Stat label="Salespeople" value={rows.length} sub={isToday ? `${count((r) => r.trackingOn)} sharing location now` : `${count((r) => r.gpsPoints > 0)} shared location`} />
            <Stat label="Morning plans" value={`${count((r) => !!r.activitySubmittedAt)}/${rows.length}`} sub="Daily activity reports" />
            <Stat label="Evening closings" value={`${count((r) => !!r.closingSubmittedAt)}/${rows.length}`} sub="Daily closing reports" />
            <Stat
              label="Distance"
              value={km(rows.reduce((s, r) => s + (r.odometerKm ?? 0), 0))}
              sub={`By odometer · GPS ${km(rows.reduce((s, r) => s + r.gpsKm, 0))}`}
            />
            <Stat label="Visits" value={rows.reduce((s, r) => s + r.visits, 0)} sub={`${rows.reduce((s, r) => s + r.promotions, 0)} promotion activities`} />
            <Stat label="Orders" value={rows.reduce((s, r) => s + r.orders, 0)} sub={rupees(rows.reduce((s, r) => s + r.orderValue, 0))} />
          </div>

          {(noSignal.length > 0 || (isToday && noPlan.length > 0)) && (
            <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              {noSignal.length > 0 && (
                <p className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    <strong>No location for 2+ hours:</strong> {noSignal.map((r) => r.name).join(", ")}
                  </span>
                </p>
              )}
              {isToday && noPlan.length > 0 && (
                <p className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    <strong>No morning plan yet:</strong> {noPlan.map((r) => r.name).join(", ")}
                  </span>
                </p>
              )}
            </div>
          )}

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4" /> {isToday ? "Last known locations" : "Last location of the day"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <FieldMap points={mapPoints} height={320} />
            </CardContent>
          </Card>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search name, zone or employee ID" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
            </div>
            {hiddenCount > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setShowHidden((v) => !v)}>
                {showHidden ? <EyeOff className="mr-1 h-4 w-4" /> : <Eye className="mr-1 h-4 w-4" />}
                {showHidden ? "Leave out hidden accounts" : `Show hidden accounts (${hiddenCount})`}
              </Button>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {shown.map((r) => (
              <PersonCard key={r.id} row={r} date={date} isToday={isToday} onHide={(h) => void setHidden(r, h)} />
            ))}
            {shown.length === 0 && <p className="text-sm text-muted-foreground">No salespeople match.</p>}
          </div>
        </>
      )}
    </div>
  );
}

function PersonCard({ row: r, date, isToday, onHide }: { row: TeamRow; date: string; isToday: boolean; onHide: (hidden: boolean) => void }) {
  const status = r.status !== "ACTIVE" ? (
    <Chip tone="gray">Inactive</Chip>
  ) : r.noRecentPing ? (
    <Chip tone="red">No signal 2h+</Chip>
  ) : isToday && r.trackingOn ? (
    <Chip tone="green">Tracking on</Chip>
  ) : r.gpsPoints > 0 ? (
    <Chip tone="blue">{r.gpsPoints} location points</Chip>
  ) : (
    <Chip tone="gray">No location</Chip>
  );

  return (
    <Link
      href={`/dashboard/sales-team/${r.id}?date=${date}`}
      className={`group block rounded-xl border bg-white p-4 transition hover:border-emerald-300 hover:shadow-md ${r.hidden ? "opacity-60" : ""}`}
    >
      <div className="flex items-start gap-3">
        <Avatar name={r.name} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="truncate font-semibold group-hover:text-emerald-800">{r.name}</p>
            {status}
          </div>
          <p className="truncate text-xs text-muted-foreground">
            {[r.zoneName, r.employeeId].filter(Boolean).join(" · ") || r.email}
            {r.lastSeenAt ? ` · last seen ${time(r.lastSeenAt)}` : ""}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {r.activitySubmittedAt ? <Chip tone="green">Plan {time(r.activitySubmittedAt)}</Chip> : <Chip tone="amber">No morning plan</Chip>}
        {r.closingSubmittedAt ? <Chip tone="green">Closed {time(r.closingSubmittedAt)}</Chip> : <Chip tone="gray">Not closed</Chip>}
        {r.gaps > 0 && <Chip tone="red">{r.gaps} gap{r.gaps > 1 ? "s" : ""}</Chip>}
      </div>

      <div className="mt-3 grid grid-cols-4 gap-2 text-center">
        <Mini label="Km" value={r.odometerKm ?? (r.gpsKm || "—")} hint={r.odometerKm != null ? "odometer" : r.gpsKm ? "GPS" : ""} />
        <Mini label="Visits" value={r.visits} />
        <Mini label="Orders" value={r.orders} hint={r.orders ? rupees(r.orderValue) : ""} />
        <Mini label="Promos" value={r.promotions} />
      </div>

      <div className="mt-3">
        <p className="mb-1 text-xs font-medium text-muted-foreground">Sales today</p>
        <Progress done={r.salesAchievement} target={r.salesTarget} />
      </div>

      <div className="mt-3 flex justify-end border-t pt-2">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onHide(!r.hidden);
          }}
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          {r.hidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          {r.hidden ? "Show in monitor" : "Hide from monitor"}
        </button>
      </div>
    </Link>
  );
}

function Mini({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="rounded-lg bg-slate-50 px-1 py-2">
      <p className="text-lg font-bold tabular-nums leading-tight">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
      {hint ? <p className="truncate text-[10px] text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
