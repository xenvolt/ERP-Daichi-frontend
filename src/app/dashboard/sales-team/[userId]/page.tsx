"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DayView } from "@/components/field/monitor/DayView";
import { PerformanceView } from "@/components/field/monitor/PerformanceView";
import { Avatar, Chip, Spinner, shiftDay, type Person } from "@/components/field/monitor/shared";
import { apiFetch } from "@/lib/api";
import { dateKeyIST } from "@/lib/dates-ist";

/** Admin: one salesperson. "Day" shows the route, reports, odometer photos and approvals; "Performance" shows trends and a score. */
export default function SalespersonPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <SalespersonView />
    </Suspense>
  );
}

function SalespersonView() {
  const { userId } = useParams<{ userId: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const today = dateKeyIST();
  const date = params.get("date") || today;
  const tab = params.get("tab") === "performance" ? "performance" : "day";
  const [person, setPerson] = useState<Person | null>(null);

  useEffect(() => {
    apiFetch(`/api/field-monitor/people/${userId}/day?date=${today}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setPerson(d?.person ?? null));
  }, [userId, today]);

  const go = (next: { date?: string; tab?: string }) => {
    const q = new URLSearchParams({ date: next.date ?? date, tab: next.tab ?? tab });
    router.replace(`/dashboard/sales-team/${userId}?${q.toString()}`, { scroll: false });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar name={person?.name || "?"} className="h-14 w-14 text-lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">{person?.name || "Salesperson"}</h1>
            {person && person.status !== "ACTIVE" ? <Chip tone="gray">Inactive</Chip> : null}
          </div>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {person?.zoneName ? <span>{person.zoneName}</span> : null}
            {person?.employeeId ? <span>{person.employeeId}</span> : null}
            {person?.phone ? (
              <a href={`tel:${person.phone}`} className="inline-flex items-center gap-1 hover:text-foreground">
                <Phone className="h-3.5 w-3.5" /> {person.phone}
              </a>
            ) : null}
            {person?.email ? (
              <a href={`mailto:${person.email}`} className="inline-flex items-center gap-1 hover:text-foreground">
                <Mail className="h-3.5 w-3.5" /> {person.email}
              </a>
            ) : null}
          </p>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(v) => go({ tab: v })}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="day">Day</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
          </TabsList>
          {tab === "day" && (
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" aria-label="Previous day" onClick={() => go({ date: shiftDay(date, -1) })}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Input type="date" value={date} max={today} onChange={(e) => e.target.value && go({ date: e.target.value })} className="w-44" />
              <Button variant="outline" size="icon" aria-label="Next day" disabled={date >= today} onClick={() => go({ date: shiftDay(date, 1) })}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
        <TabsContent value="day" className="mt-6">
          <DayView userId={userId} date={date} />
        </TabsContent>
        <TabsContent value="performance" className="mt-6">
          <PerformanceView userId={userId} today={today} onOpenDay={(d) => go({ date: d, tab: "day" })} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
