"use client";

import { useMemo, useState } from "react";
import Fuse from "fuse.js";
import { Check, RotateCcw } from "lucide-react";
import { AppShell, PageIntro, useBatch } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { EmptyState, Panel, SearchField, StatusBadge, Td, Th, selectClass } from "@/components/ui/ledger";
import { churchName } from "@/lib/data/seed";
import { scopedAttendees } from "@/lib/data/metrics";
import { markPaid, unmarkPaid, useAppState } from "@/lib/data/store";

export function PaymentView({ station }) {
  const state = useAppState();
  const { batchId } = useBatch();
  const [query, setQuery] = useState("");
  const [churchFilter, setChurchFilter] = useState("all");
  const [onlyUnpaid, setOnlyUnpaid] = useState(false);

  const people = scopedAttendees(state, batchId);
  const fuse = useMemo(() => new Fuse(people, { keys: ["name", "id"], threshold: 0.4, ignoreLocation: true }), [people]);

  let results = query.trim() ? fuse.search(query.trim()).map((result) => result.item) : [...people];
  if (churchFilter !== "all") results = results.filter((person) => person.churchId === churchFilter);
  if (onlyUnpaid) results = results.filter((person) => !person.paid);
  results.sort((a, b) => Number(a.paid) - Number(b.paid) || a.name.localeCompare(b.name));

  const paid = people.filter((person) => person.paid).length;

  return (
    <AppShell station={station}>
      <PageIntro
        title="Payment"
        description="Payment is a status flag, not a transaction. Mark a fee as collected, or unmark it when the record was wrong."
        meta={
          <>
            <StatusBadge tone="ink">{paid} paid</StatusBadge>
            <StatusBadge tone="amber">{people.length - paid} unpaid</StatusBadge>
            <span className="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-muted-foreground">Synthetic demo data</span>
          </>
        }
      />

      <Panel>
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
          <div className="min-w-[12rem] flex-1">
            <SearchField value={query} onChange={setQuery} placeholder="Search a name or ID" label="Search payments" autoFocus />
          </div>
          <select value={churchFilter} onChange={(event) => setChurchFilter(event.target.value)} aria-label="Filter by church" className={selectClass}>
            <option value="all">All churches</option>
            {state.churches.map((church) => (
              <option key={church.id} value={church.id}>
                {church.name}
              </option>
            ))}
          </select>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-foreground">
            <input type="checkbox" checked={onlyUnpaid} onChange={(event) => setOnlyUnpaid(event.target.checked)} className="size-3.5 accent-foreground" />
            Unpaid only
          </label>
        </div>

        {results.length === 0 ? (
          <EmptyState title="Nothing to show">
            {people.length === 0 ? "No one is registered in this batch yet." : "No attendee matches this search and filter."}
          </EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse">
              <thead className="border-b border-border">
                <tr>
                  <Th>Attendee</Th>
                  <Th>Type</Th>
                  <Th>Church</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Action</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {results.map((person) => (
                  <tr key={person.id} className="transition-colors hover:bg-muted/50">
                    <Td className="font-medium">{person.name}</Td>
                    <Td>
                      <span className="text-[0.7rem] capitalize text-muted-foreground">{person.type}</span>
                    </Td>
                    <Td>
                      <span className="text-[0.72rem] text-muted-foreground">{churchName(state, person.churchId)}</span>
                    </Td>
                    <Td>
                      <StatusBadge tone={person.paid ? "ink" : "amber"}>{person.paid ? "Paid" : "Unpaid"}</StatusBadge>
                    </Td>
                    <Td className="text-right">
                      {person.paid ? (
                        <Button type="button" variant="outline" size="xs" onClick={() => unmarkPaid(person.id)}>
                          <RotateCcw aria-hidden="true" />
                          Unmark
                        </Button>
                      ) : (
                        <Button type="button" size="xs" onClick={() => markPaid(person.id)}>
                          <Check aria-hidden="true" />
                          Mark paid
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
          <p className="text-[0.68rem] text-muted-foreground">Showing {results.length} of {people.length}. Every change is written to the audit log.</p>
        </div>
      </Panel>
    </AppShell>
  );
}
