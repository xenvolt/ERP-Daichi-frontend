"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Check, Clock, MapPin, Navigation, ShoppingCart, Sprout, Store, Sun, Moon, WifiOff, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldMap } from "@/components/field/FieldMap";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import { OdometerPhotos } from "./OdometerPhotos";
import { Chip, Progress, Spinner, Stat, km, rupees, time } from "./shared";

type Approval = { status: "SUBMITTED" | "APPROVED" | "REJECTED"; byName?: string; at?: string; note?: string } | null;

type DayData = {
  date: string;
  report: {
    id: string;
    darId: string | null;
    dcrId: string | null;
    activity: {
      submittedAt: string;
      placesToVisit: string[];
      salesTarget: number;
      collectionTarget: number;
      newDealerAppointmentPlan: string[];
      demonstrationPlan: string[];
      farmerMeetingPlan: string[];
      openingOdometer?: number;
    } | null;
    closing: {
      submittedAt: string;
      closingOdometer?: number;
      placesVisited: string[];
      dealersVisited: { dealerName: string }[];
      salesAchievement: number;
      collectionAchievement: number;
      newDealerAppointment?: { dealerName?: string; details: string };
      farmersVisited: { name: string; location?: string; notes?: string }[];
      otherWork?: string;
    } | null;
    activityApproval: Approval;
    closingApproval: Approval;
    hasOpeningOdometerPhoto: boolean;
    hasClosingOdometerPhoto: boolean;
  } | null;
  summary: {
    odometerKm: number | null;
    gpsKm: number;
    gpsPoints: number;
    firstPointAt: string | null;
    lastPointAt: string | null;
    visits: number;
    orders: number;
    orderValue: number;
    promotions: number;
    newDealers: number;
  };
  trail: { latitude: number; longitude: number; recordedAt: string; source?: string }[];
  gaps: { from: string; to: string; minutes: number }[];
  visits: {
    id: string;
    visitDate: string;
    dealerName?: string;
    prospectName?: string;
    purpose: string;
    personsMet: string;
    discussionNotes: string;
    nextAction?: string;
    followUpDate?: string;
    latitude?: number;
    longitude?: number;
  }[];
  orders: { id: string; orderNumber: string; dealerName?: string; totalAmount: number; status: string; createdAt: string }[];
  promotions: {
    id: string;
    activityType: string | null;
    farmerName: string;
    villageName?: string;
    cropType: string;
    problemDescription?: string;
    recommendation?: string;
    createdAt: string;
  }[];
  dealers: { id: string; firmName: string; city: string; status: string; createdAt: string }[];
  timeline: { at: string; kind: string; title: string; detail?: string }[];
};

const ACTIVITY_LABELS: Record<string, string> = {
  RECOMMENDATION: "Recommendation",
  FIELD_WORK: "Field work",
  DEMO: "Demonstration",
  FARMER_MEETING: "Farmer meeting",
  CAMPAIGN: "Campaign",
};

const EVENT_STYLE: Record<string, { icon: typeof Sun; color: string }> = {
  activity: { icon: Sun, color: "bg-amber-100 text-amber-700" },
  closing: { icon: Moon, color: "bg-indigo-100 text-indigo-700" },
  tracking: { icon: Navigation, color: "bg-emerald-100 text-emerald-700" },
  visit: { icon: Store, color: "bg-blue-100 text-blue-700" },
  order: { icon: ShoppingCart, color: "bg-violet-100 text-violet-700" },
  promotion: { icon: Sprout, color: "bg-lime-100 text-lime-700" },
  dealer: { icon: Store, color: "bg-teal-100 text-teal-700" },
  gap: { icon: WifiOff, color: "bg-red-100 text-red-700" },
};

/** One salesperson's day: route map, timeline, odometer photos, everything they filled in, and approvals. */
export function DayView({ userId, date }: { userId: string; date: string }) {
  const [data, setData] = useState<DayData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setData(null);
    setError(null);
    apiFetch(`/api/field-monitor/people/${userId}/day?date=${date}`)
      .then(async (r) => {
        const body = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(body.error || "Could not load this day");
        setData(body);
      })
      .catch((e) => setError(e.message));
  }, [userId, date]);

  if (error) return <p className="py-10 text-center text-red-700">{error}</p>;
  if (!data) return <Spinner />;

  const { report, summary: s } = data;
  const gapEdges = new Set(data.gaps.flatMap((g) => [g.from, g.to]));
  const trailPoints = data.trail.map((p, i) => ({
    lat: p.latitude,
    lng: p.longitude,
    label: `${i === 0 ? "First point · " : i === data.trail.length - 1 ? "Last point · " : ""}${time(p.recordedAt)}`,
    color: gapEdges.has(p.recordedAt) ? "#dc2626" : i === data.trail.length - 1 ? "#14543a" : "#047857",
  }));
  const visitPins = data.visits
    .filter((v) => v.latitude != null && v.longitude != null)
    .map((v) => ({ lat: v.latitude!, lng: v.longitude!, label: `Visit: ${v.dealerName || v.prospectName || "dealer"} · ${time(v.visitDate)}`, color: "#2563eb" }));

  const setApproval = (section: "activity" | "closing", approval: Approval) =>
    setData((d) => (d && d.report ? { ...d, report: { ...d.report, [`${section}Approval`]: approval } } : d));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Stat label="By odometer" value={km(s.odometerKm)} sub={report?.closing ? "Closing − opening" : "Waiting for closing"} />
        <Stat label="By GPS" value={km(s.gpsKm)} sub="Straight-line between points" />
        <Stat label="Location shared" value={s.gpsPoints ? `${time(s.firstPointAt)}–${time(s.lastPointAt)}` : "None"} sub={`${s.gpsPoints} points · ${data.gaps.length} gap${data.gaps.length === 1 ? "" : "s"}`} className="col-span-2 md:col-span-1" />
        <Stat label="Visits" value={s.visits} sub={s.newDealers ? `${s.newDealers} new dealer${s.newDealers > 1 ? "s" : ""}` : undefined} />
        <Stat label="Orders" value={s.orders} sub={rupees(s.orderValue)} />
        <Stat label="Promotions" value={s.promotions} />
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <MapPin className="h-4 w-4" /> Route travelled
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              <Dot color="#047857" /> location point <Dot color="#dc2626" /> before/after a 2-hour gap <Dot color="#2563eb" /> dealer visit
            </p>
          </CardHeader>
          <CardContent>
            <FieldMap points={trailPoints} markers={visitPins} trail height={440} />
          </CardContent>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="h-4 w-4" /> Timeline
            </CardTitle>
          </CardHeader>
          <CardContent className="max-h-[480px] overflow-y-auto">
            {data.timeline.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing recorded on this day.</p>
            ) : (
              <ol className="relative space-y-4 border-l border-slate-200 pl-6">
                {data.timeline.map((e, i) => {
                  const style = EVENT_STYLE[e.kind] || EVENT_STYLE.tracking;
                  const Icon = style.icon;
                  return (
                    <li key={i} className="relative">
                      <span className={cn("absolute -left-[37px] flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-white", style.color)}>
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <p className="text-xs tabular-nums text-muted-foreground">{time(e.at)}</p>
                      <p className="text-sm font-medium">{e.title}</p>
                      {e.detail ? <p className="text-xs text-muted-foreground">{e.detail}</p> : null}
                    </li>
                  );
                })}
              </ol>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Odometer photos</CardTitle>
          </CardHeader>
          <CardContent>
            <OdometerPhotos
              reportId={report?.id ?? null}
              hasOpening={!!report?.hasOpeningOdometerPhoto}
              hasClosing={!!report?.hasClosingOdometerPhoto}
              opening={report?.activity?.openingOdometer ?? null}
              closing={report?.closing?.closingOdometer ?? null}
              openingAt={report?.activity?.submittedAt}
              closingAt={report?.closing?.submittedAt}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Plan vs actual</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="mb-1 text-xs font-medium text-muted-foreground">Sales</p>
              <Progress done={report?.closing?.salesAchievement ?? null} target={report?.activity?.salesTarget ?? null} />
            </div>
            <div>
              <p className="mb-1 text-xs font-medium text-muted-foreground">Collection</p>
              <Progress done={report?.closing?.collectionAchievement ?? null} target={report?.activity?.collectionTarget ?? null} />
            </div>
            <PlacesCompare planned={report?.activity?.placesToVisit || []} visited={report?.closing?.placesVisited || []} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ReportCard
          title="Morning plan (Daily Activity Report)"
          icon={<Sun className="h-4 w-4 text-amber-600" />}
          reportId={report?.id}
          section="activity"
          code={report?.darId}
          submittedAt={report?.activity?.submittedAt}
          approval={report?.activityApproval ?? null}
          onApproval={(a) => setApproval("activity", a)}
        >
          {report?.activity ? (
            <dl className="space-y-3 text-sm">
              <Field label="Places to visit" list={report.activity.placesToVisit} />
              <Field label="Sales target" value={rupees(report.activity.salesTarget)} />
              <Field label="Collection target" value={rupees(report.activity.collectionTarget)} />
              <Field label="New dealer appointments planned" list={report.activity.newDealerAppointmentPlan} />
              <Field label="Demonstrations planned" list={report.activity.demonstrationPlan} />
              <Field label="Farmer meetings planned" list={report.activity.farmerMeetingPlan} />
              <Field label="Opening odometer" value={report.activity.openingOdometer?.toLocaleString("en-IN") ?? "Not entered"} />
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">Not submitted.</p>
          )}
        </ReportCard>

        <ReportCard
          title="Evening closing (Daily Closing Report)"
          icon={<Moon className="h-4 w-4 text-indigo-600" />}
          reportId={report?.id}
          section="closing"
          code={report?.dcrId}
          submittedAt={report?.closing?.submittedAt}
          approval={report?.closingApproval ?? null}
          onApproval={(a) => setApproval("closing", a)}
        >
          {report?.closing ? (
            <dl className="space-y-3 text-sm">
              <Field label="Places visited" list={report.closing.placesVisited} />
              <Field label="Dealers visited" list={report.closing.dealersVisited.map((d) => d.dealerName)} />
              <Field label="Sales achieved" value={rupees(report.closing.salesAchievement)} />
              <Field label="Collection achieved" value={rupees(report.closing.collectionAchievement)} />
              <Field
                label="New dealer appointment"
                value={
                  report.closing.newDealerAppointment?.details
                    ? `${report.closing.newDealerAppointment.dealerName ? `${report.closing.newDealerAppointment.dealerName}: ` : ""}${report.closing.newDealerAppointment.details}`
                    : "None"
                }
              />
              <Field
                label="Farmers visited"
                list={report.closing.farmersVisited.map((f) => [f.name, f.location, f.notes].filter(Boolean).join(" · "))}
              />
              <Field label="Other work" value={report.closing.otherWork || "—"} />
              <Field label="Closing odometer" value={report.closing.closingOdometer?.toLocaleString("en-IN") ?? "Not entered"} />
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">Not submitted.</p>
          )}
        </ReportCard>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Dealer visits ({data.visits.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {data.visits.length === 0 ? (
            <p className="text-sm text-muted-foreground">No visits recorded.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {data.visits.map((v) => (
                <div key={v.id} className="rounded-lg border p-3 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium">{v.dealerName || v.prospectName || "Dealer"}</p>
                    <span className="text-xs tabular-nums text-muted-foreground">{time(v.visitDate)}</span>
                  </div>
                  <p className="text-muted-foreground">{v.purpose}</p>
                  {v.personsMet ? <p className="mt-1">Met: {v.personsMet}</p> : null}
                  {v.discussionNotes ? <p className="mt-1">{v.discussionNotes}</p> : null}
                  {v.nextAction ? (
                    <p className="mt-1 text-xs">
                      Next: {v.nextAction}
                      {v.followUpDate ? ` (by ${new Date(v.followUpDate).toLocaleDateString("en-IN")})` : ""}
                    </p>
                  ) : null}
                  {v.latitude != null ? (
                    <a className="mt-1 inline-block text-xs text-emerald-700 underline" href={`https://www.openstreetmap.org/?mlat=${v.latitude}&mlon=${v.longitude}#map=16/${v.latitude}/${v.longitude}`} target="_blank" rel="noreferrer">
                      Open location
                    </a>
                  ) : (
                    <p className="mt-1 text-xs text-amber-700">No location captured</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Orders ({data.orders.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {data.orders.length === 0 && <p className="text-muted-foreground">No orders.</p>}
            {data.orders.map((o) => (
              <a key={o.id} href={`/dashboard/orders/${o.id}`} className="flex items-center justify-between rounded-lg border p-3 hover:bg-slate-50">
                <span>
                  <span className="font-medium">{o.orderNumber}</span>
                  <span className="block text-xs text-muted-foreground">
                    {o.dealerName} · {time(o.createdAt)}
                  </span>
                </span>
                <span className="text-right">
                  <span className="font-semibold tabular-nums">{rupees(o.totalAmount)}</span>
                  <span className="block text-xs text-muted-foreground">{o.status.replace(/_/g, " ").toLowerCase()}</span>
                </span>
              </a>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Sales promotion activities ({data.promotions.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {data.promotions.length === 0 && <p className="text-muted-foreground">No promotion activities.</p>}
            {data.promotions.map((p) => (
              <div key={p.id} className="rounded-lg border p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium">
                    {p.farmerName}
                    {p.villageName ? `, ${p.villageName}` : ""}
                  </p>
                  {p.activityType ? <Chip tone="green">{ACTIVITY_LABELS[p.activityType] || p.activityType}</Chip> : null}
                </div>
                <p className="text-xs text-muted-foreground">
                  {p.cropType} · {time(p.createdAt)}
                </p>
                {p.problemDescription ? <p className="mt-1">Issue: {p.problemDescription}</p> : null}
                {p.recommendation ? <p className="mt-1">Advice: {p.recommendation}</p> : null}
              </div>
            ))}
            {data.dealers.length > 0 && (
              <div className="pt-2">
                <p className="mb-1 text-xs font-medium text-muted-foreground">New dealers added</p>
                {data.dealers.map((d) => (
                  <p key={d.id}>
                    {d.firmName}, {d.city} <span className="text-xs text-muted-foreground">({d.status.toLowerCase()})</span>
                  </p>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Dot({ color }: { color: string }) {
  return <span className="mx-1 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: color }} />;
}

function Field({ label, value, list }: { label: string; value?: ReactNode; list?: string[] }) {
  const items = list?.filter(Boolean);
  return (
    <div>
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd>
        {list ? (
          items && items.length ? (
            <ul className="list-inside list-disc">
              {items.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          ) : (
            "—"
          )
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

/** Planned places next to the places actually reported, matching names loosely. */
function PlacesCompare({ planned, visited }: { planned: string[]; visited: string[] }) {
  if (planned.length === 0 && visited.length === 0) return <p className="text-sm text-muted-foreground">No places planned or reported.</p>;
  const norm = (x: string) => x.trim().toLowerCase();
  const visitedSet = new Set(visited.map(norm));
  const plannedSet = new Set(planned.map(norm));
  const extra = visited.filter((v) => !plannedSet.has(norm(v)));
  return (
    <div className="text-sm">
      <p className="mb-1 text-xs font-medium text-muted-foreground">
        Places: {visited.length} visited of {planned.length} planned
      </p>
      <ul className="space-y-1">
        {planned.map((p, i) => (
          <li key={i} className="flex items-center gap-2">
            {visitedSet.has(norm(p)) ? <Check className="h-4 w-4 text-emerald-600" /> : <X className="h-4 w-4 text-red-500" />}
            {p}
          </li>
        ))}
        {extra.map((p, i) => (
          <li key={`x${i}`} className="flex items-center gap-2 text-blue-700">
            <MapPin className="h-4 w-4" />
            {p} <span className="text-xs text-muted-foreground">(not in plan)</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ReportCard({
  title,
  icon,
  reportId,
  section,
  code,
  submittedAt,
  approval,
  onApproval,
  children,
}: {
  title: string;
  icon: ReactNode;
  reportId?: string;
  section: "activity" | "closing";
  code?: string | null;
  submittedAt?: string;
  approval: Approval;
  onApproval: (a: Approval) => void;
  children: ReactNode;
}) {
  const [busy, setBusy] = useState(false);

  async function decide(status: "APPROVED" | "REJECTED") {
    if (!reportId) return;
    let note: string | undefined;
    if (status === "REJECTED") {
      const typed = window.prompt("Reason for rejecting (the salesperson can see this):");
      if (typed === null) return;
      note = typed.trim() || undefined;
    }
    setBusy(true);
    try {
      const res = await apiFetch(`/api/daily-reports/${reportId}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, status, note }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Could not save the decision");
      onApproval(body[`${section}Approval`] ?? { status, note });
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              {icon} {title}
            </CardTitle>
            {submittedAt ? (
              <p className="text-xs text-muted-foreground">
                Submitted {time(submittedAt)}
                {code ? ` · ${code}` : ""}
              </p>
            ) : null}
          </div>
          {approval?.status === "APPROVED" ? (
            <Chip tone="green">Approved{approval.byName ? ` by ${approval.byName}` : ""}</Chip>
          ) : approval?.status === "REJECTED" ? (
            <Chip tone="red">Rejected</Chip>
          ) : submittedAt ? (
            <Chip tone="amber">Waiting for approval</Chip>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {children}
        {approval?.status === "REJECTED" && approval.note ? <p className="rounded-lg bg-red-50 p-2 text-sm text-red-800">Reason: {approval.note}</p> : null}
        {submittedAt && approval?.status !== "APPROVED" ? (
          <div className="flex gap-2 border-t pt-3">
            <Button size="sm" onClick={() => void decide("APPROVED")} disabled={busy}>
              <Check className="mr-1 h-4 w-4" /> Approve
            </Button>
            {approval?.status !== "REJECTED" && (
              <Button size="sm" variant="outline" onClick={() => void decide("REJECTED")} disabled={busy}>
                <X className="mr-1 h-4 w-4" /> Reject
              </Button>
            )}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
