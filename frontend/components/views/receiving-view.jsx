"use client";

import { useMemo, useState } from "react";
import Fuse from "fuse.js";
import { Check, RotateCcw, UserPlus } from "lucide-react";
import { AppShell, PageIntro, useBatch } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { EmptyState, Field, Panel, PanelHead, SearchField, StatusBadge, Td, Th, fieldClass, selectClass } from "@/components/ui/ledger";
import { churchName } from "@/lib/data/seed";
import { scopedAttendees } from "@/lib/data/metrics";
import { addWalkIn, checkIn, undoCheckIn, useAppState } from "@/lib/data/store";

export function ReceivingView({ station }) {
  const state = useAppState();
  const { batchId } = useBatch();
  const [query, setQuery] = useState("");
  const [churchFilter, setChurchFilter] = useState("all");
  const [walkin, setWalkin] = useState({ name: "", churchId: "mcc", gender: "female" });
  const [notice, setNotice] = useState(null);

  const people = scopedAttendees(state, batchId);
  const fuse = useMemo(() => new Fuse(people, { keys: ["name", "id"], threshold: 0.4, ignoreLocation: true }), [people]);

  const filtered = churchFilter === "all" ? people : people.filter((person) => person.churchId === churchFilter);
  const results = query.trim()
    ? fuse.search(query.trim()).map((result) => result.item).filter((person) => churchFilter === "all" || person.churchId === churchFilter)
    : [...filtered].sort((a, b) => Number(a.present) - Number(b.present) || a.name.localeCompare(b.name));

  const present = people.filter((person) => person.present).length;

  function submitWalkIn(event) {
    event.preventDefault();
    const result = addWalkIn(walkin);
    if (!result.ok) {
      setNotice({ tone: "danger", message: result.reason });
      return;
    }
    setNotice({
      tone: result.possibleDuplicate ? "amber" : "ink",
      message: result.possibleDuplicate
        ? `Walk-in saved. Possible duplicate of ${result.possibleDuplicate} — confirm before releasing materials.`
        : "Walk-in saved and checked in. It now shows as unassigned in Lodging.",
    });
    setWalkin((current) => ({ ...current, name: "" }));
  }

  return (
    <AppShell station={station}>
      <PageIntro
        title="Check-in"
        description="Find the attendee by name, mark them present, and reverse it in one tap if it was the wrong person. Walk-ins are logged here and land unassigned for Lodging."
        meta={
          <>
            <StatusBadge tone="ink">{present} present</StatusBadge>
            <StatusBadge tone="amber">{people.length - present} not yet</StatusBadge>
            <span className="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-muted-foreground">Synthetic demo data</span>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Panel>
          <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
            <div className="min-w-[12rem] flex-1">
              <SearchField value={query} onChange={setQuery} placeholder="Search a name or ID" label="Search attendees" autoFocus />
            </div>
            <select value={churchFilter} onChange={(event) => setChurchFilter(event.target.value)} aria-label="Filter by church" className={selectClass}>
              <option value="all">All churches</option>
              {state.churches.map((church) => (
                <option key={church.id} value={church.id}>
                  {church.name}
                </option>
              ))}
            </select>
          </div>

          {results.length === 0 ? (
            <EmptyState title="No matching attendee">
              Check the spelling or clear the church filter. If they are not on the list, log a walk-in on the right.
            </EmptyState>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse">
                <thead className="border-b border-border">
                  <tr>
                    <Th>Attendee</Th>
                    <Th>Type</Th>
                    <Th>Status</Th>
                    <Th>Checked in</Th>
                    <Th className="text-right">Action</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {results.map((person) => (
                    <tr key={person.id} className="transition-colors hover:bg-muted/50">
                      <Td>
                        <span className="block text-sm font-medium text-foreground">{person.name}</span>
                        <span className="block text-[0.68rem] text-muted-foreground">{churchName(state, person.churchId)}</span>
                      </Td>
                      <Td>
                        <span className="text-[0.7rem] capitalize text-muted-foreground">{person.type}</span>
                      </Td>
                      <Td>
                        <StatusBadge tone={person.present ? "ink" : "idle"}>{person.present ? "Present" : "Absent"}</StatusBadge>
                      </Td>
                      <Td>
                        <span className="font-mono text-[0.68rem] tabular-nums text-muted-foreground">
                          {person.present ? `${person.presentAt} · ${person.presentBy}` : "—"}
                        </span>
                      </Td>
                      <Td className="text-right">
                        {person.present ? (
                          <Button type="button" variant="outline" size="xs" onClick={() => undoCheckIn(person.id)}>
                            <RotateCcw aria-hidden="true" />
                            Undo
                          </Button>
                        ) : (
                          <Button type="button" size="xs" onClick={() => checkIn(person.id)}>
                            <Check aria-hidden="true" />
                            Mark present
                          </Button>
                        )}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="border-t border-border px-4 py-2.5">
            <p className="text-[0.68rem] text-muted-foreground">
              Showing {results.length} {results.length === 1 ? "attendee" : "attendees"}. Search is typo-tolerant.
            </p>
          </div>
        </Panel>

        <Panel as="div">
          <PanelHead title="Log a walk-in" meta="Not on any list" />
          <form onSubmit={submitWalkIn} className="space-y-3 px-4 py-4">
            <Field label="Full name" htmlFor="walkin-name">
              <input
                id="walkin-name"
                value={walkin.name}
                onChange={(event) => setWalkin((current) => ({ ...current, name: event.target.value }))}
                placeholder="e.g. Pat Reyes"
                className={fieldClass}
              />
            </Field>
            <Field label="Church" htmlFor="walkin-church">
              <select
                id="walkin-church"
                value={walkin.churchId}
                onChange={(event) => setWalkin((current) => ({ ...current, churchId: event.target.value }))}
                className={fieldClass}
              >
                {state.churches.map((church) => (
                  <option key={church.id} value={church.id}>
                    {church.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Gender" htmlFor="walkin-gender" hint="Required so Lodging can assign a bed.">
              <select
                id="walkin-gender"
                value={walkin.gender}
                onChange={(event) => setWalkin((current) => ({ ...current, gender: event.target.value }))}
                className={fieldClass}
              >
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
            </Field>
            <Button type="submit" size="sm" className="w-full">
              <UserPlus aria-hidden="true" />
              Log and check in
            </Button>
            {notice ? (
              <p
                role="status"
                className={
                  notice.tone === "danger"
                    ? "rounded-lg border border-destructive/40 bg-destructive/5 px-2.5 py-2 text-[0.7rem] leading-5 text-destructive"
                    : "rounded-lg border border-border bg-muted/50 px-2.5 py-2 text-[0.7rem] leading-5 text-muted-foreground"
                }
              >
                {notice.message}
              </p>
            ) : (
              <p className="text-[0.7rem] leading-5 text-muted-foreground">
                A duplicate check runs on save. Existing attendees should be checked in from the search, not logged again.
              </p>
            )}
          </form>
        </Panel>
      </div>
    </AppShell>
  );
}
