"use client";

import { useState } from "react";
import { Printer, Scissors, Send } from "lucide-react";
import { AppShell, PageIntro, useBatch } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { EmptyState, Meter, Panel, SearchField, StatusBadge, Td, Th, selectClass } from "@/components/ui/ledger";
import { churchName } from "@/lib/data/seed";
import { counts, scopedAttendees } from "@/lib/data/metrics";
import { confirmPrep, confirmPrint, release, useAppState } from "@/lib/data/store";

function PipelineBoard({ station, config }) {
  const StageIcon = config.icon;
  const state = useAppState();
  const { batchId } = useBatch();
  const [query, setQuery] = useState("");
  const [churchFilter, setChurchFilter] = useState("all");
  const [selected, setSelected] = useState([]);
  const [pending, setPending] = useState(null);
  const [error, setError] = useState(null);

  const people = scopedAttendees(state, batchId);
  const c = counts(state, batchId);
  const done = config.doneCount(c);

  const queue = people
    .filter(config.inQueue)
    .filter((person) => (churchFilter === "all" ? true : person.churchId === churchFilter))
    .filter((person) => {
      const term = query.trim().toLowerCase();
      if (!term) return true;
      return person.name.toLowerCase().includes(term) || churchName(state, person.churchId).toLowerCase().includes(term);
    });

  const idsInView = queue.map((person) => person.id);
  const selectedInView = selected.filter((id) => idsInView.includes(id));
  const allSelected = idsInView.length > 0 && selectedInView.length === idsInView.length;

  function toggle(id) {
    setSelected((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]));
  }

  function toggleAll() {
    setSelected((current) => {
      if (allSelected) return current.filter((id) => !idsInView.includes(id));
      return [...new Set([...current, ...idsInView])];
    });
  }

  function ask(ids) {
    if (ids.length === 0) return;
    setPending(ids);
    setError(null);
  }

  function confirm() {
    const result = config.action(pending);
    if (result && result.ok === false) {
      setError(result.reason);
      return;
    }
    setPending(null);
    setSelected([]);
  }

  return (
    <AppShell station={station}>
      <PageIntro
        title={config.title}
        description={config.description}
        meta={
          <>
            <StatusBadge tone="ink">{done} of {c.registered} done</StatusBadge>
            <StatusBadge tone={queue.length ? "amber" : "ink"}>{queue.length} in queue</StatusBadge>
            <span className="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-muted-foreground">Synthetic demo data</span>
          </>
        }
      />

      <Panel>
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
          <div className="min-w-[12rem] flex-1">
            <SearchField value={query} onChange={setQuery} placeholder="Search the queue" label="Search queue" />
          </div>
          <select value={churchFilter} onChange={(event) => setChurchFilter(event.target.value)} aria-label="Filter by church" className={selectClass}>
            <option value="all">All churches</option>
            {state.churches.map((church) => (
              <option key={church.id} value={church.id}>
                {church.name}
              </option>
            ))}
          </select>
          <Button type="button" size="sm" disabled={selectedInView.length === 0} onClick={() => ask(selectedInView)}>
            <StageIcon aria-hidden="true" />
            {config.actionLabel} ({selectedInView.length})
          </Button>
        </div>

        <div className="flex items-center gap-3 border-b border-border px-4 py-2.5">
          <Meter value={done} total={c.registered} tone="ink" className="max-w-xs" />
          <span className="font-mono text-[0.66rem] tabular-nums text-muted-foreground">{done}/{c.registered} {config.doneLabel}</span>
        </div>

        {pending ? (
          <div className="flex flex-wrap items-center gap-2 border-b border-border bg-muted/40 px-4 py-2.5">
            <p className="text-xs font-medium text-foreground">{config.confirmText(pending.length)}</p>
            <Button type="button" size="xs" onClick={confirm}>
              Confirm
            </Button>
            <Button type="button" variant="ghost" size="xs" onClick={() => setPending(null)}>
              Cancel
            </Button>
          </div>
        ) : null}

        {error ? (
          <div className="border-b border-destructive/40 bg-destructive/5 px-4 py-2.5">
            <p className="text-[0.7rem] text-destructive">{error}</p>
          </div>
        ) : null}

        {queue.length === 0 ? (
          <EmptyState title={config.emptyTitle}>{config.emptyBody}</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse">
              <thead className="border-b border-border">
                <tr>
                  <Th className="w-10">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleAll}
                      aria-label="Select all in view"
                      className="size-3.5 accent-foreground"
                    />
                  </Th>
                  <Th>Attendee</Th>
                  <Th>Church</Th>
                  <Th>Type</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Action</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {queue.map((person) => (
                  <tr key={person.id} className="transition-colors hover:bg-muted/50">
                    <Td>
                      <input
                        type="checkbox"
                        checked={selected.includes(person.id)}
                        onChange={() => toggle(person.id)}
                        aria-label={`Select ${person.name}`}
                        className="size-3.5 accent-foreground"
                      />
                    </Td>
                    <Td>
                      <span className="block text-sm font-medium text-foreground">{person.name}</span>
                      <span className="block font-mono text-[0.64rem] text-muted-foreground">{person.id}</span>
                    </Td>
                    <Td>
                      <span className="text-[0.72rem] text-muted-foreground">{churchName(state, person.churchId)}</span>
                    </Td>
                    <Td>
                      <span className="text-[0.7rem] capitalize text-muted-foreground">{person.type}</span>
                    </Td>
                    <Td>{config.statusBadge(person)}</Td>
                    <Td className="text-right">
                      <Button type="button" variant="outline" size="xs" onClick={() => ask([person.id])}>
                        {config.rowLabel}
                      </Button>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-border px-4 py-2.5">
          <p className="text-[0.68rem] text-muted-foreground">{config.footnote}</p>
        </div>
      </Panel>
    </AppShell>
  );
}

export function PrintingView({ station }) {
  return (
    <PipelineBoard
      station={station}
      config={{
        title: "ID printing",
        description: "Confirm the print of one ID nametag and five meal stubs per attendee. Confirming unlocks cutting and prep.",
        icon: Printer,
        actionLabel: "Confirm print",
        rowLabel: "Print",
        doneLabel: "printed",
        doneCount: (c) => c.printed,
        inQueue: (person) => !person.printed,
        action: (ids) => {
          confirmPrint(ids);
          return { ok: true };
        },
        confirmText: (n) => `Print 1 ID + 5 meal stubs for ${n} ${n === 1 ? "attendee" : "attendees"}?`,
        statusBadge: (person) => (
          <StatusBadge tone={person.present ? "ink" : "idle"}>{person.present ? "Checked in" : "Not checked in"}</StatusBadge>
        ),
        emptyTitle: "Every attendee is printed",
        emptyBody: "Nothing is waiting at the printers. New attendees appear here after import.",
        footnote: "Each attendee is one ID nametag plus five meal stubs. Bulk confirm is one audit entry per batch.",
      }}
    />
  );
}

export function CuttingView({ station }) {
  return (
    <PipelineBoard
      station={station}
      config={{
        title: "Cutting & prep",
        description: "Mark the ID and stubs as cut and prepared as one unit. This queue only opens for attendees whose print is already confirmed.",
        icon: Scissors,
        actionLabel: "Confirm prep",
        rowLabel: "Prep",
        doneLabel: "prepped",
        doneCount: (c) => c.prepped,
        inQueue: (person) => person.printed && !person.prepped,
        action: (ids) => {
          confirmPrep(ids);
          return { ok: true };
        },
        confirmText: (n) => `Mark ${n} ${n === 1 ? "unit" : "units"} cut and prepared?`,
        statusBadge: () => <StatusBadge tone="blue">Print confirmed</StatusBadge>,
        emptyTitle: "Nothing to cut",
        emptyBody: "This queue fills once ID printing is confirmed. If it stays empty, check the print queue.",
        footnote: "Prep follows printing in strict order. Releasing still needs at least the print confirmed.",
      }}
    />
  );
}

export function DistributionView({ station }) {
  return (
    <PipelineBoard
      station={station}
      config={{
        title: "ID distribution",
        description: "Release the ID and five meal stubs together as one unit. Release is blocked unless the print is already confirmed.",
        icon: Send,
        actionLabel: "Release",
        rowLabel: "Release",
        doneLabel: "released",
        doneCount: (c) => c.released,
        inQueue: (person) => person.printed && !person.released,
        action: (ids) => release(ids),
        confirmText: (n) => `Release the ID + 5 stubs for ${n} ${n === 1 ? "attendee" : "attendees"}?`,
        statusBadge: (person) =>
          person.prepped ? <StatusBadge tone="ink">Prepped</StatusBadge> : <StatusBadge tone="amber">Prep pending</StatusBadge>,
        emptyTitle: "Nothing to release",
        emptyBody: "This queue fills once IDs are printed. Search a name only works for attendees already on the register.",
        footnote: "IDs and meal stubs are released as a single unit and every release is written to the audit log.",
      }}
    />
  );
}
