"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { AppShell, PageIntro, useBatch } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Field, Meter, Panel, PanelHead, SearchField, StatusBadge, Td, Th, fieldClass } from "@/components/ui/ledger";
import { occupancy, scopedAttendees } from "@/lib/data/metrics";
import { exportSheet } from "@/lib/data/export";
import { toggleUser, updateConfig, useAppState } from "@/lib/data/store";
import { cn } from "@/lib/utils";

const TABS = ["Batches", "Churches", "Lodging", "Users", "Config", "Audit log"];

export function AdminView({ station }) {
  const state = useAppState();
  const { batchId } = useBatch();
  const [tab, setTab] = useState("Batches");
  const [auditQuery, setAuditQuery] = useState("");
  const [draft, setDraft] = useState({
    canvaHeaders: state.config.canvaHeaders,
    maxRowsPerFile: state.config.maxRowsPerFile,
    duplicateThreshold: state.config.duplicateThreshold,
  });
  const [saved, setSaved] = useState(false);

  const people = scopedAttendees(state, batchId);
  const areas = occupancy(state);

  const audit = state.audit.filter((entry) => {
    const term = auditQuery.trim().toLowerCase();
    if (!term) return true;
    return `${entry.actor} ${entry.action} ${entry.subject} ${entry.note}`.toLowerCase().includes(term);
  });

  function saveConfig(event) {
    event.preventDefault();
    updateConfig({
      canvaHeaders: draft.canvaHeaders,
      maxRowsPerFile: Number(draft.maxRowsPerFile) || 200,
      duplicateThreshold: Number(draft.duplicateThreshold) || 0.82,
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3000);
  }

  function exportAudit() {
    exportSheet(
      "audit-log.xlsx",
      "Audit",
      audit.map((entry) => ({ Time: entry.at, Actor: entry.actor, Action: entry.action, Subject: entry.subject, Note: entry.note })),
    );
  }

  return (
    <AppShell station={station}>
      <PageIntro
        title="Admin console"
        description="Set up the retreat, manage the team's access, and read the audit trail. Every configuration change is itself recorded."
        meta={
          <>
            <StatusBadge tone="ink">{state.users.filter((user) => user.status === "active").length} active users</StatusBadge>
            <span className="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-muted-foreground">Synthetic demo data</span>
          </>
        }
      />

      <Panel>
        <div className="flex flex-wrap items-center gap-1 border-b border-border">
          {TABS.map((entry) => (
            <button
              key={entry}
              type="button"
              onClick={() => setTab(entry)}
              aria-current={tab === entry ? "page" : undefined}
              className={cn(
                "-mb-px border-b-2 px-3 py-2 text-xs font-medium transition-colors",
                tab === entry ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {entry}
            </button>
          ))}
        </div>

        {tab === "Batches" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse">
              <thead className="border-b border-border">
                <tr>
                  <Th>Batch</Th>
                  <Th>Dates</Th>
                  <Th className="text-right">Cap</Th>
                  <Th className="text-right">Registered</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {state.batches.map((batch) => (
                  <tr key={batch.id} className="transition-colors hover:bg-muted/50">
                    <Td className="font-medium">{batch.name}</Td>
                    <Td>
                      <span className="text-[0.72rem] text-muted-foreground">{batch.dates}</span>
                    </Td>
                    <Td mono className="text-right text-muted-foreground">{batch.cap.toLocaleString()}</Td>
                    <Td mono className="text-right">{state.attendees.filter((person) => person.batchId === batch.id).length}</Td>
                    <Td>
                      <StatusBadge tone={batch.status === "open" ? "ink" : "idle"}>{batch.status}</StatusBadge>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {tab === "Churches" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse">
              <thead className="border-b border-border">
                <tr>
                  <Th>Church</Th>
                  <Th className="text-right">Expected</Th>
                  <Th className="text-right">Registered</Th>
                  <Th>Submission</Th>
                  <Th>Coverage</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {state.churches.map((church) => {
                  const registered = people.filter((person) => person.churchId === church.id).length;
                  return (
                    <tr key={church.id} className="transition-colors hover:bg-muted/50">
                      <Td className="font-medium">{church.name}</Td>
                      <Td mono className="text-right text-muted-foreground">{church.expected}</Td>
                      <Td mono className="text-right">{registered}</Td>
                      <Td>
                        {church.submitted ? (
                          <span className="font-mono text-[0.68rem] text-muted-foreground">{church.submittedAt}</span>
                        ) : (
                          <StatusBadge tone="danger">Pending</StatusBadge>
                        )}
                      </Td>
                      <Td className="w-40">
                        <Meter value={registered} total={church.expected} />
                      </Td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}

        {tab === "Lodging" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse">
              <thead className="border-b border-border">
                <tr>
                  <Th>Area</Th>
                  <Th>Wing</Th>
                  <Th>Rule</Th>
                  <Th className="text-right">Occupancy</Th>
                  <Th>Fill</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {areas.map((area) => (
                  <tr key={area.id} className="transition-colors hover:bg-muted/50">
                    <Td className="font-medium">{area.name}</Td>
                    <Td>
                      <span className="text-[0.72rem] text-muted-foreground">{area.wing}</span>
                    </Td>
                    <Td>
                      <span className="text-[0.72rem] capitalize text-muted-foreground">{area.gender}</span>
                    </Td>
                    <Td mono className="text-right">{area.occupied}/{area.capacity}</Td>
                    <Td className="w-40">
                      <Meter value={area.occupied} total={area.capacity} tone={area.full ? "amber" : "ink"} />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {tab === "Users" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse">
              <thead className="border-b border-border">
                <tr>
                  <Th>Name</Th>
                  <Th>Role</Th>
                  <Th>Email</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Access</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {state.users.map((user) => (
                  <tr key={user.id} className="transition-colors hover:bg-muted/50">
                    <Td className="font-medium">{user.name}</Td>
                    <Td>
                      <span className="text-[0.72rem] text-muted-foreground">{user.role}</span>
                    </Td>
                    <Td>
                      <span className="font-mono text-[0.68rem] text-muted-foreground">{user.email}</span>
                    </Td>
                    <Td>
                      <StatusBadge tone={user.status === "active" ? "ink" : "danger"}>{user.status}</StatusBadge>
                    </Td>
                    <Td className="text-right">
                      <Button type="button" variant="outline" size="xs" onClick={() => toggleUser(user.id)}>
                        {user.status === "active" ? "Disable" : "Enable"}
                      </Button>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {tab === "Config" ? (
          <form onSubmit={saveConfig} className="max-w-xl space-y-4 px-4 py-4">
            <Field label="Canva header schema" htmlFor="config-headers" hint="Exports are blocked when a file's headers do not match this exactly.">
              <input
                id="config-headers"
                value={draft.canvaHeaders}
                onChange={(event) => setDraft((current) => ({ ...current, canvaHeaders: event.target.value }))}
                className={fieldClass}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Max rows per file" htmlFor="config-rows">
                <input
                  id="config-rows"
                  type="number"
                  min="1"
                  value={draft.maxRowsPerFile}
                  onChange={(event) => setDraft((current) => ({ ...current, maxRowsPerFile: event.target.value }))}
                  className={fieldClass}
                />
              </Field>
              <Field label="Duplicate threshold" htmlFor="config-dupes" hint="0 to 1. Higher is stricter.">
                <input
                  id="config-dupes"
                  type="number"
                  step="0.01"
                  min="0"
                  max="1"
                  value={draft.duplicateThreshold}
                  onChange={(event) => setDraft((current) => ({ ...current, duplicateThreshold: event.target.value }))}
                  className={fieldClass}
                />
              </Field>
            </div>
            <div className="flex items-center gap-3">
              <Button type="submit" size="sm">
                Save configuration
              </Button>
              {saved ? <span className="text-[0.7rem] text-muted-foreground">Saved to config and audit log.</span> : null}
            </div>
          </form>
        ) : null}

        {tab === "Audit log" ? (
          <>
            <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
              <div className="min-w-[12rem] flex-1">
                <SearchField value={auditQuery} onChange={setAuditQuery} placeholder="Filter by actor, action, or subject" label="Filter audit log" />
              </div>
              <Button type="button" variant="outline" size="sm" onClick={exportAudit}>
                <Download aria-hidden="true" />
                Export
              </Button>
            </div>
            {audit.length === 0 ? (
              <p className="px-4 py-10 text-center text-xs text-muted-foreground">No audit entries match this filter.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse">
                  <thead className="border-b border-border">
                    <tr>
                      <Th>Time</Th>
                      <Th>Actor</Th>
                      <Th>Action</Th>
                      <Th>Subject</Th>
                      <Th>Note</Th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {audit.map((entry) => (
                      <tr key={entry.id} className="transition-colors hover:bg-muted/50">
                        <Td mono className="whitespace-nowrap text-muted-foreground">{entry.at}</Td>
                        <Td className="whitespace-nowrap text-[0.72rem]">{entry.actor}</Td>
                        <Td className="whitespace-nowrap text-[0.72rem] font-medium">{entry.action}</Td>
                        <Td className="whitespace-nowrap text-[0.72rem]">{entry.subject}</Td>
                        <Td>
                          <span className="text-[0.7rem] text-muted-foreground">{entry.note}</span>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="border-t border-border px-4 py-2.5">
              <p className="text-[0.68rem] text-muted-foreground">The log is append-only. Entries cannot be edited or deleted from the interface.</p>
            </div>
          </>
        ) : null}
      </Panel>
    </AppShell>
  );
}
