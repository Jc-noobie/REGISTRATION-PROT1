"use client";

import { useEffect, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { AppShell, PageIntro, useBatch } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { EmptyState, Meter, Panel, PanelHead, StatusBadge, Td, Th } from "@/components/ui/ledger";
import { byChurch, counts, duplicateCandidates, occupancy, scopedAttendees, stages } from "@/lib/data/metrics";
import { exportSheet } from "@/lib/data/export";
import { useAppState } from "@/lib/data/store";
import { cn } from "@/lib/utils";

function clockLabel(date) {
  if (!date) return "—";
  return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
}

export function OverallDashboard({ station }) {
  const state = useAppState();
  const { batchId } = useBatch();
  const [updatedAt, setUpdatedAt] = useState(null);

  useEffect(() => {
    const kick = window.setTimeout(() => setUpdatedAt(new Date()), 0);
    const timer = window.setInterval(() => setUpdatedAt(new Date()), 5000);
    return () => {
      window.clearTimeout(kick);
      window.clearInterval(timer);
    };
  }, []);

  const c = counts(state, batchId);
  const lifecycle = stages(state, batchId);
  const churches = byChurch(state, batchId);
  const rooms = occupancy(state);
  const duplicates = duplicateCandidates(state, batchId);
  const people = scopedAttendees(state, batchId);
  const pendingChurches = state.churches.filter((church) => !church.submitted);
  const typeRows = [
    { label: "Members", value: people.filter((p) => p.type === "member").length },
    { label: "Newcomers", value: people.filter((p) => p.type === "newcomer").length },
    { label: "Walk-ins", value: people.filter((p) => p.type === "walk-in").length },
  ];

  const watch = [
    { label: "Unpaid", value: c.unpaid, detail: "Payment queue", tone: c.unpaid ? "amber" : "ink" },
    { label: "No lodging", value: c.unassigned, detail: "Awaiting a bed", tone: c.unassigned ? "amber" : "ink" },
    { label: "AI flags", value: c.aiFlags, detail: "Encoding review", tone: c.aiFlags ? "amber" : "ink" },
    { label: "Duplicate pairs", value: duplicates.length, detail: "Awaiting a decision", tone: duplicates.length ? "amber" : "ink" },
    { label: "Lists outstanding", value: pendingChurches.length, detail: "Churches not yet submitted", tone: pendingChurches.length ? "danger" : "ink" },
  ];

  function exportHeadcount() {
    exportSheet(
      "batch-1-confirmed-headcount.xlsx",
      "Headcount",
      churches.map((church) => ({
        Church: church.name,
        Confirmed: church.registered,
        Members: people.filter((p) => p.churchId === church.id && p.type === "member").length,
        Newcomers: people.filter((p) => p.churchId === church.id && p.type === "newcomer").length,
        "Walk-ins": people.filter((p) => p.churchId === church.id && p.type === "walk-in").length,
        Paid: church.paid,
        Lodged: church.lodged,
        Released: church.released,
        Submission: church.submitted ? `Submitted ${church.submittedAt}` : "Pending",
      })),
    );
  }

  return (
    <AppShell station={station}>
      <PageIntro
        title="Register overview"
        description="Every number below derives from the confirmed list for the selected batch. Use it to spot what is lagging, not to change records."
        meta={
          <>
            <StatusBadge tone="ink">Live console</StatusBadge>
            <span className="font-mono text-[0.68rem] tabular-nums text-muted-foreground">
              Updated {clockLabel(updatedAt)} · checks every 5s
            </span>
            <span className="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-muted-foreground">Synthetic demo data</span>
          </>
        }
        actions={
          <>
            <Button type="button" variant="outline" size="sm" onClick={() => setUpdatedAt(new Date())}>
              <RefreshCw aria-hidden="true" />
              Refresh
            </Button>
            <Button type="button" size="sm" onClick={exportHeadcount}>
              <Download aria-hidden="true" />
              Confirmed headcount
            </Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel className="lg:col-span-2">
          <PanelHead title="Lifecycle" meta={`${c.registered} registered`} />
          {c.registered === 0 ? (
            <EmptyState title="No one registered in this batch yet">
              Import a church list from Encoding to start the register.
            </EmptyState>
          ) : (
            <ul className="divide-y divide-border">
              {lifecycle.map((stage, index) => {
                const pct = c.registered ? Math.round((stage.value / c.registered) * 100) : 0;
                return (
                  <li key={stage.key} className="grid grid-cols-[7.5rem_3.5rem_1fr_2.5rem] items-center gap-3 px-4 py-2.5">
                    <span className="flex items-center gap-2 text-xs font-medium text-foreground">
                      <span className="font-mono text-[0.62rem] tabular-nums text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
                      {stage.label}
                    </span>
                    <span className={cn("text-right font-mono text-sm tabular-nums", stage.value === 0 ? "text-muted-foreground" : "text-foreground")}>
                      {stage.value}
                    </span>
                    <Meter value={stage.value} total={c.registered} tone="ink" />
                    <span className="text-right font-mono text-[0.66rem] tabular-nums text-muted-foreground">{pct}%</span>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel>
          <PanelHead title="Watchlist" meta="Needs attention" />
          <ul className="divide-y divide-border">
            {watch.map((item) => (
              <li key={item.label} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-foreground">{item.label}</p>
                  <p className="text-[0.68rem] text-muted-foreground">{item.detail}</p>
                </div>
                <span
                  className={cn(
                    "flex min-w-8 items-center justify-center rounded-md px-1.5 py-0.5 font-mono text-xs tabular-nums",
                    item.value === 0 ? "text-muted-foreground" : "bg-foreground text-background",
                  )}
                >
                  {item.value}
                </span>
              </li>
            ))}
          </ul>
          <div className="border-t border-border px-4 py-3">
            <p className="text-[0.68rem] leading-5 text-muted-foreground">
              Billing and exports are generated from the confirmed headcount after removals, never from uploads.
            </p>
          </div>
        </Panel>
      </div>

      <Panel className="mt-4">
        <PanelHead title="By church" meta={`${churches.filter((church) => church.registered > 0).length} of ${churches.length} churches`} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse">
            <thead className="border-b border-border">
              <tr>
                <Th>Church</Th>
                <Th className="text-right">Registered</Th>
                <Th className="text-right">Present</Th>
                <Th className="text-right">Paid</Th>
                <Th className="text-right">Lodged</Th>
                <Th className="text-right">Printed</Th>
                <Th className="text-right">Released</Th>
                <Th>Submission</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {churches.map((church) => (
                <tr key={church.id} className="transition-colors hover:bg-muted/50">
                  <Td className="font-medium">{church.name}</Td>
                  <Td mono className="text-right">{church.registered}</Td>
                  <Td mono className="text-right">{church.present}</Td>
                  <Td mono className="text-right">{church.paid}</Td>
                  <Td mono className="text-right">{church.lodged}</Td>
                  <Td mono className="text-right">{church.printed}</Td>
                  <Td mono className="text-right">{church.released}</Td>
                  <Td>
                    {church.submitted ? (
                      <span className="font-mono text-[0.68rem] text-muted-foreground">Submitted {church.submittedAt}</span>
                    ) : (
                      <StatusBadge tone="danger">Pending</StatusBadge>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-foreground">
              <tr>
                <Td className="font-medium">All churches</Td>
                <Td mono className="text-right font-medium">{c.registered}</Td>
                <Td mono className="text-right font-medium">{c.present}</Td>
                <Td mono className="text-right font-medium">{c.paid}</Td>
                <Td mono className="text-right font-medium">{c.lodged}</Td>
                <Td mono className="text-right font-medium">{c.printed}</Td>
                <Td mono className="text-right font-medium">{c.released}</Td>
                <Td />
              </tr>
            </tfoot>
          </table>
        </div>
      </Panel>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel>
          <PanelHead title="Lodging occupancy" meta={`${c.lodged} lodge ${c.lodged === 1 ? "bed" : "beds"} filled`} />
          <ul className="divide-y divide-border">
            {rooms.map((area) => {
              const pct = area.capacity ? Math.round((area.occupied / area.capacity) * 100) : 0;
              return (
                <li key={area.id} className="grid grid-cols-[7rem_1fr_auto] items-center gap-3 px-4 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-foreground">{area.name}</p>
                    <p className="truncate text-[0.66rem] text-muted-foreground">{area.wing}</p>
                  </div>
                  <Meter value={area.occupied} total={area.capacity} tone={area.full ? "amber" : "ink"} />
                  <span className="font-mono text-[0.68rem] tabular-nums text-muted-foreground">
                    {area.occupied}/{area.capacity}
                  </span>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel>
          <PanelHead title="Composition" meta="Who is on the register" />
          <ul className="divide-y divide-border">
            {typeRows.map((row) => (
              <li key={row.label} className="grid grid-cols-[7rem_3rem_1fr] items-center gap-3 px-4 py-2.5">
                <span className="text-xs font-medium text-foreground">{row.label}</span>
                <span className="text-right font-mono text-sm tabular-nums text-foreground">{row.value}</span>
                <Meter value={row.value} total={c.registered} tone="ink" />
              </li>
            ))}
          </ul>
          <div className="border-t border-border">
            <div className="flex items-center justify-between px-4 py-2">
              <span className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-muted-foreground">Lists outstanding</span>
              <span className="font-mono text-[0.66rem] tabular-nums text-muted-foreground">{pendingChurches.length}</span>
            </div>
            <ul className="divide-y divide-border">
              {pendingChurches.length === 0 ? (
                <li className="px-4 py-3 text-[0.68rem] text-muted-foreground">Every participating church has submitted its list.</li>
              ) : (
                pendingChurches.map((church) => (
                  <li key={church.id} className="flex items-center justify-between gap-3 px-4 py-2">
                    <span className="truncate text-xs text-foreground">{church.name}</span>
                    <StatusBadge tone="danger">List outstanding</StatusBadge>
                  </li>
                ))
              )}
            </ul>
          </div>
        </Panel>
      </div>
    </AppShell>
  );
}
