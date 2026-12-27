import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Types and small building blocks shared by the Sales team monitor pages. */

export type TeamRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  employeeId: string;
  zoneName: string;
  status: string;
  hidden: boolean;
  trackingOn: boolean;
  lastSeenAt: string | null;
  lastLocation: { latitude: number; longitude: number } | null;
  noRecentPing: boolean;
  reportId: string | null;
  activitySubmittedAt: string | null;
  closingSubmittedAt: string | null;
  odometerKm: number | null;
  gpsKm: number;
  gpsPoints: number;
  gaps: number;
  visits: number;
  orders: number;
  orderValue: number;
  promotions: number;
  newDealers: number;
  salesTarget: number | null;
  salesAchievement: number | null;
  collectionTarget: number | null;
  collectionAchievement: number | null;
};

export type Person = { id: string; name: string; email: string; phone: string; employeeId: string; zoneName: string; status: string; hidden: boolean };

export const time = (v: string | Date | null | undefined) =>
  v ? new Date(v).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "—";

export const km = (v: number | null | undefined) => (v == null ? "—" : `${v.toLocaleString("en-IN", { maximumFractionDigits: 1 })} km`);

export const rupees = (v: number | null | undefined) =>
  v == null ? "—" : `₹${Math.round(v).toLocaleString("en-IN")}`;

export const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

export function shiftDay(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00+05:30`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-sm font-semibold text-white", className)}>
      {initials(name)}
    </div>
  );
}

const tones = {
  green: "bg-emerald-50 text-emerald-700 border-emerald-200",
  red: "bg-red-50 text-red-700 border-red-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  gray: "bg-slate-50 text-slate-600 border-slate-200",
  blue: "bg-blue-50 text-blue-700 border-blue-200",
};

export function Chip({ tone, children }: { tone: keyof typeof tones; children: ReactNode }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium", tones[tone])}>{children}</span>;
}

export function Stat({ label, value, sub, className }: { label: string; value: ReactNode; sub?: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-xl border bg-white p-4", className)}>
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
      {sub ? <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p> : null}
    </div>
  );
}

/** Achievement against a target as a thin bar; empty when no target was set. */
export function Progress({ done, target }: { done: number | null; target: number | null }) {
  if (!target) return <p className="text-xs text-muted-foreground">No target set</p>;
  const ratio = Math.min(1, (done ?? 0) / target);
  return (
    <div className="space-y-1">
      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div className={cn("h-full rounded-full", ratio >= 1 ? "bg-emerald-600" : ratio >= 0.5 ? "bg-amber-500" : "bg-red-500")} style={{ width: `${ratio * 100}%` }} />
      </div>
      <p className="text-xs text-muted-foreground tabular-nums">
        {rupees(done ?? 0)} of {rupees(target)} ({Math.round(((done ?? 0) / target) * 100)}%)
      </p>
    </div>
  );
}

export function Spinner() {
  return (
    <div className="flex justify-center py-12">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
    </div>
  );
}
