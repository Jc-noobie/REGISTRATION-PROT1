"use client";

import { useState } from "react";
import * as XLSX from "xlsx";
import { AlertTriangle, Download, FileSpreadsheet, Upload, X } from "lucide-react";
import { AppShell, PageIntro, useBatch } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { EmptyState, Field, Meter, Panel, PanelHead, StatusBadge, Td, Th, fieldClass, selectClass } from "@/components/ui/ledger";
import { churchName } from "@/lib/data/seed";
import { duplicateCandidates, scopedAttendees } from "@/lib/data/metrics";
import { exportChunks } from "@/lib/data/export";
import { importAttendees, removeAttendee, useAppState } from "@/lib/data/store";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "masterfile", label: "Masterfile" },
  { id: "duplicates", label: "Duplicate review" },
  { id: "submissions", label: "Submissions" },
  { id: "export", label: "Canva export" },
];

async function parseWorkbook(file) {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const matrix = XLSX.utils.sheet_to_json(sheet, { header: 1, blankrows: false, defval: "" });

  const header = (matrix[0] ?? []).map((cell) => String(cell).trim());
  const findColumn = (terms) =>
    header.findIndex((cell) => terms.some((term) => cell.toLowerCase().includes(term)));

  const nameColumn = findColumn(["name", "pangalan"]);
  const genderColumn = findColumn(["gender", "sex", "kasarian"]);

  const rows = [];
  let blank = 0;
  let flagged = 0;
  let aiFlags = 0;
  const seen = new Map();

  for (let index = 1; index < matrix.length; index += 1) {
    const row = matrix[index];
    if (!row || row.every((cell) => cell == null || String(cell).trim() === "")) {
      blank += 1;
      continue;
    }
    const name = nameColumn >= 0 ? String(row[nameColumn] ?? "").trim() : "";
    if (!name) {
      flagged += 1;
      continue;
    }
    let gender = genderColumn >= 0 ? String(row[genderColumn] ?? "").trim().toLowerCase() : "";
    if (gender.startsWith("m") && !gender.startsWith("f")) gender = "male";
    else if (gender) gender = "female";
    else {
      gender = "female";
      flagged += 1;
    }
    if (name.length <= 3) aiFlags += 1;
    seen.set(name.toLowerCase(), (seen.get(name.toLowerCase()) ?? 0) + 1);
    rows.push({ name, gender, aiFlag: name.length <= 3 });
  }

  const duplicateNames = [...seen.values()].filter((count) => count > 1).length;

  return {
    total: Math.max(0, matrix.length - 1),
    headers: header,
    nameColumnFound: nameColumn >= 0,
    genderColumnFound: genderColumn >= 0,
    rows,
    blank,
    flagged,
    duplicateNames,
    aiFlags,
  };
}

function Tabs({ active, onChange, duplicates }) {
  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-border">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          aria-current={active === tab.id ? "page" : undefined}
          className={cn(
            "-mb-px border-b-2 px-3 py-2 text-xs font-medium transition-colors",
            active === tab.id
              ? "border-foreground text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {tab.label}
          {tab.id === "duplicates" && duplicates > 0 ? (
            <span className="ml-1.5 rounded-md bg-chart-1/15 px-1 font-mono text-[0.62rem] tabular-nums text-foreground">{duplicates}</span>
          ) : null}
        </button>
      ))}
    </div>
  );
}

export function EncodingView({ station }) {
  const state = useAppState();
  const { batchId } = useBatch();
  const [tab, setTab] = useState("masterfile");
  const [query, setQuery] = useState("");
  const [churchFilter, setChurchFilter] = useState("all");
  const [showImport, setShowImport] = useState(false);
  const [importForm, setImportForm] = useState({ churchId: "taguig", type: "member" });
  const [parse, setParse] = useState({ status: "idle" });
  const [pendingRemove, setPendingRemove] = useState(null);
  const [removeReason, setRemoveReason] = useState("");
  const [removeError, setRemoveError] = useState(null);
  const [dismissed, setDismissed] = useState([]);
  const [exportHeaders, setExportHeaders] = useState(state.config.canvaHeaders);

  const people = scopedAttendees(state, batchId);
  const duplicates = duplicateCandidates(state, batchId).filter((pair) => !dismissed.includes(`${pair.a.id}-${pair.b.id}`));
  const currentBatch = state.batches.find((batch) => batch.id === batchId) ?? state.batches[0];

  const masterfile = people
    .filter((person) => (churchFilter === "all" ? true : person.churchId === churchFilter))
    .filter((person) => {
      const term = query.trim().toLowerCase();
      if (!term) return true;
      return person.name.toLowerCase().includes(term) || churchName(state, person.churchId).toLowerCase().includes(term) || person.id.toLowerCase().includes(term);
    });

  async function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setParse({ status: "parsing", fileName: file.name });
    try {
      const result = await parseWorkbook(file);
      setParse({ status: "ready", fileName: file.name, ...result });
    } catch {
      setParse({ status: "error", fileName: file.name, message: "Could not read that file. Use a valid .xlsx or .xls workbook." });
    }
  }

  function commitImport() {
    const result = importAttendees(parse.rows, { churchId: importForm.churchId, type: importForm.type });
    if (!result.ok) {
      setParse((current) => ({ ...current, status: "error", message: result.reason }));
      return;
    }
    setParse((current) => ({ ...current, status: "done", added: result.added }));
    setTab("masterfile");
  }

  function confirmRemove() {
    if (!pendingRemove) return;
    const result = removeAttendee(pendingRemove.id, removeReason);
    if (!result.ok) {
      setRemoveError(result.reason);
      return;
    }
    setPendingRemove(null);
    setRemoveReason("");
    setRemoveError(null);
  }

  const schema = state.config.canvaHeaders.split(",").map((entry) => entry.trim()).filter(Boolean);
  const provided = exportHeaders.split(",").map((entry) => entry.trim()).filter(Boolean);
  const normalize = (list) => list.map((entry) => entry.toLowerCase());
  const schemaNorm = normalize(schema);
  const providedNorm = normalize(provided);
  const missing = schema.filter((entry) => !providedNorm.includes(entry.toLowerCase()));
  const extra = provided.filter((entry) => !schemaNorm.includes(entry.toLowerCase()));
  const headersMatch = missing.length === 0 && extra.length === 0 && provided.length === schema.length;

  const canvaRows = people.map((person) => {
    const row = {};
    schema.forEach((header) => {
      const key = header.toLowerCase();
      if (key.includes("name")) row[header] = person.name;
      else if (key.includes("church")) row[header] = churchName(state, person.churchId);
      else if (key.includes("gender") || key.includes("sex")) row[header] = person.gender;
      else if (key.includes("role") || key.includes("type")) row[header] = person.type;
      else if (key.includes("batch")) row[header] = currentBatch.name;
      else if (key.includes("age")) row[header] = "";
      else row[header] = "";
    });
    return row;
  });

  function downloadCanva() {
    if (!headersMatch) return;
    exportChunks("canva-batch-1", canvaRows, state.config.maxRowsPerFile);
  }

  return (
    <AppShell station={station}>
      <PageIntro
        title="Masterfile & encoding"
        description="Import a church's raw list, let the rules flag what is wrong, then keep the confirmed attendee record. Bad rows are flagged, never dropped."
        meta={
          <>
            <StatusBadge tone="ink">{people.length} active</StatusBadge>
            {duplicates.length ? <StatusBadge tone="amber">{duplicates.length} duplicate pairs</StatusBadge> : null}
            <span className="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-muted-foreground">Synthetic demo data</span>
          </>
        }
        actions={
          <>
            <Button type="button" variant="outline" size="sm" onClick={() => setShowImport((value) => !value)}>
              <Upload aria-hidden="true" />
              Upload Excel
            </Button>
            <Button type="button" size="sm" onClick={() => setTab("export")}>
              <Download aria-hidden="true" />
              Export Canva
            </Button>
          </>
        }
      />

      {showImport ? (
        <Panel className="mb-4">
          <PanelHead
            title="Import a church list"
            meta="Parsed in the browser"
            action={
              <Button type="button" variant="ghost" size="icon-sm" onClick={() => setShowImport(false)} aria-label="Close import">
                <X aria-hidden="true" />
              </Button>
            }
          />
          <div className="grid gap-4 px-4 py-4 lg:grid-cols-[260px_minmax(0,1fr)]">
            <div className="space-y-3">
              <Field label="Church" htmlFor="import-church">
                <select
                  id="import-church"
                  value={importForm.churchId}
                  onChange={(event) => setImportForm((current) => ({ ...current, churchId: event.target.value }))}
                  className={fieldClass}
                >
                  {state.churches.map((church) => (
                    <option key={church.id} value={church.id}>
                      {church.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Attendee type" htmlFor="import-type" hint="Applied to the whole sheet unless the file carries it.">
                <select
                  id="import-type"
                  value={importForm.type}
                  onChange={(event) => setImportForm((current) => ({ ...current, type: event.target.value }))}
                  className={fieldClass}
                >
                  <option value="member">Member</option>
                  <option value="newcomer">Newcomer</option>
                </select>
              </Field>
              <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border bg-muted/30 px-3 py-6 text-center transition-colors hover:bg-muted/60">
                <FileSpreadsheet className="size-5 text-muted-foreground" aria-hidden="true" />
                <span className="text-xs font-medium text-foreground">{parse.fileName ?? "Choose .xlsx or .xls"}</span>
                <span className="text-[0.66rem] text-muted-foreground">Raw file is never stored</span>
                <input type="file" accept=".xlsx,.xls" onChange={handleFile} className="sr-only" />
              </label>
            </div>

            <div className="min-w-0">
              {parse.status === "idle" ? (
                <div className="flex h-full flex-col items-center justify-center rounded-lg border border-border bg-muted/20 px-4 py-10 text-center">
                  <p className="text-sm font-medium text-foreground">Nothing parsed yet</p>
                  <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                    Choose a workbook to preview rows, flagged blanks, duplicates, and AI advisories before committing.
                  </p>
                </div>
              ) : parse.status === "parsing" ? (
                <div className="flex h-full items-center justify-center rounded-lg border border-border bg-muted/20 px-4 py-10">
                  <p className="text-xs text-muted-foreground">Parsing {parse.fileName}…</p>
                </div>
              ) : parse.status === "error" ? (
                <div className="rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3">
                  <p className="flex items-center gap-2 text-xs font-medium text-destructive">
                    <AlertTriangle className="size-4" aria-hidden="true" />
                    {parse.message}
                  </p>
                </div>
              ) : parse.status === "done" ? (
                <div className="rounded-lg border border-border bg-muted/20 px-4 py-6">
                  <p className="text-sm font-medium text-foreground">Import committed</p>
                  <p className="mt-1 text-xs text-muted-foreground">{parse.added} attendees added to {churchName(state, importForm.churchId)}. The masterfile is updated.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
                    {[
                      { label: "Rows read", value: parse.total },
                      { label: "Usable", value: parse.rows.length },
                      { label: "Flagged", value: parse.flagged + parse.blank, tone: parse.flagged + parse.blank ? "amber" : "ink" },
                      { label: "Duplicates", value: parse.duplicateNames, tone: parse.duplicateNames ? "amber" : "ink" },
                    ].map((cell) => (
                      <div key={cell.label} className="bg-card px-3 py-2.5">
                        <dt className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-muted-foreground">{cell.label}</dt>
                        <dd className={cn("mt-0.5 font-mono text-lg tabular-nums", cell.tone === "amber" ? "text-chart-1" : "text-foreground")}>{cell.value}</dd>
                      </div>
                    ))}
                  </dl>
                  {!parse.nameColumnFound ? (
                    <p className="rounded-lg border border-destructive/40 bg-destructive/5 px-3 py-2 text-[0.7rem] text-destructive">
                      No name column was detected in the header row. Rows cannot be imported without one.
                    </p>
                  ) : null}
                  {parse.aiFlags ? (
                    <p className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-[0.7rem] leading-5 text-muted-foreground">
                      AI advisory: {parse.aiFlags} reading{parse.aiFlags === 1 ? "" : "s"} look incomplete. Advice only — nothing is changed automatically.
                    </p>
                  ) : null}
                  {parse.rows.length ? (
                    <div className="overflow-hidden rounded-lg border border-border">
                      <table className="w-full border-collapse">
                        <thead className="border-b border-border bg-muted/30">
                          <tr>
                            <Th>Name</Th>
                            <Th>Gender</Th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {parse.rows.slice(0, 5).map((row, index) => (
                            <tr key={`${row.name}-${index}`}>
                              <Td className="font-medium">{row.name}</Td>
                              <Td className="capitalize text-muted-foreground">{row.gender}</Td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : null}
                  <div className="flex items-center gap-2">
                    <Button type="button" size="sm" onClick={commitImport} disabled={!parse.rows.length || !parse.nameColumnFound}>
                      Commit import
                    </Button>
                    <span className="text-[0.68rem] text-muted-foreground">
                      {parse.rows.length > 5 ? `Previewing 5 of ${parse.rows.length} rows` : "Parse is a demo of the validation gate"}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Panel>
      ) : null}

      <Panel>
        <Tabs active={tab} onChange={setTab} duplicates={duplicates.length} />

        {tab === "masterfile" ? (
          <>
            <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
              <div className="min-w-[12rem] flex-1">
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search name, church, or ID"
                  aria-label="Search masterfile"
                  className={cn(fieldClass, "[&::-webkit-search-cancel-button]:hidden")}
                />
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
            {masterfile.length === 0 ? (
              <EmptyState title="No attendees match">
                Change the filter, or import a church list to add records.
              </EmptyState>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse">
                  <thead className="border-b border-border">
                    <tr>
                      <Th>Attendee</Th>
                      <Th>Type</Th>
                      <Th>Church</Th>
                      <Th>Gender</Th>
                      <Th>Lodging</Th>
                      <Th>Print</Th>
                      <Th className="text-right">Remove</Th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {masterfile.map((person) => (
                      <tr key={person.id} className="align-top transition-colors hover:bg-muted/50">
                        <Td>
                          <span className="block text-sm font-medium text-foreground">{person.name}</span>
                          <span className="block font-mono text-[0.66rem] text-muted-foreground">{person.id}</span>
                        </Td>
                        <Td>
                          <span className="text-[0.7rem] capitalize text-muted-foreground">{person.type}</span>
                        </Td>
                        <Td>
                          <span className="text-[0.72rem] text-muted-foreground">{churchName(state, person.churchId)}</span>
                        </Td>
                        <Td>
                          <span className="text-[0.72rem] capitalize text-muted-foreground">{person.gender}</span>
                        </Td>
                        <Td>
                          <StatusBadge tone={person.roomId ? "ink" : "amber"}>{person.roomId ? "Assigned" : "None"}</StatusBadge>
                        </Td>
                        <Td>
                          <StatusBadge tone={person.printed ? "ink" : "idle"}>{person.printed ? "Printed" : "Not yet"}</StatusBadge>
                        </Td>
                        <Td className="text-right">
                          <Button type="button" variant="ghost" size="xs" onClick={() => { setPendingRemove(person); setRemoveReason(""); setRemoveError(null); }}>
                            Remove
                          </Button>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {pendingRemove ? (
              <div className="border-t border-border bg-muted/30 px-4 py-3">
                <p className="text-xs font-medium text-foreground">
                  Remove {pendingRemove.name} — a reason is required and kept in the removal log.
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <input
                    value={removeReason}
                    onChange={(event) => { setRemoveReason(event.target.value); setRemoveError(null); }}
                    placeholder="Reason, e.g. withdrawal confirmed by coordinator"
                    aria-label="Removal reason"
                    className={cn(fieldClass, "max-w-md flex-1")}
                  />
                  <Button type="button" variant="destructive" size="sm" onClick={confirmRemove}>
                    Remove attendee
                  </Button>
                  <Button type="button" variant="ghost" size="sm" onClick={() => { setPendingRemove(null); setRemoveError(null); }}>
                    Cancel
                  </Button>
                </div>
                {removeError ? <p className="mt-1.5 text-[0.7rem] text-destructive">{removeError}</p> : null}
              </div>
            ) : null}
            <div className="border-t border-border px-4 py-2.5">
              <p className="text-[0.68rem] text-muted-foreground">Showing {masterfile.length} of {people.length}. Removals free a bed and drop the confirmed headcount.</p>
            </div>
          </>
        ) : null}

        {tab === "duplicates" ? (
          duplicates.length === 0 ? (
            <EmptyState title="Nothing to resolve">
              The fuzzy and rule checks found no duplicate pairs in this batch. Keep the list clean as it grows.
            </EmptyState>
          ) : (
            <ul className="divide-y divide-border">
              {duplicates.map((pair) => {
                const key = `${pair.a.id}-${pair.b.id}`;
                return (
                  <li key={key} className="px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-[0.64rem] uppercase tracking-[0.1em] text-muted-foreground">
                        Possible match · score {pair.score.toFixed(2)}
                      </p>
                      <StatusBadge tone={pair.score > 0.9 ? "danger" : "amber"}>{pair.score > 0.9 ? "Likely same person" : "Review"}</StatusBadge>
                    </div>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {[pair.a, pair.b].map((person) => (
                        <div key={person.id} className="rounded-lg border border-border px-3 py-2">
                          <p className="text-sm font-medium text-foreground">{person.name}</p>
                          <p className="text-[0.68rem] text-muted-foreground">{churchName(state, person.churchId)} · {person.type}</p>
                          <p className="mt-1 font-mono text-[0.64rem] text-muted-foreground">{person.id}</p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Button type="button" variant="outline" size="xs" onClick={() => setDismissed((current) => [...current, key])}>
                        Keep both
                      </Button>
                      <Button type="button" variant="ghost" size="xs" onClick={() => { setPendingRemove(pair.b); setRemoveReason(""); setRemoveError(null); setTab("masterfile"); }}>
                        Remove {pair.b.name.split(" ")[0]}
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )
        ) : null}

        {tab === "submissions" ? (
          <>
            <PanelHead title="Church submissions" meta={`${state.churches.filter((church) => church.submitted).length} of ${state.churches.length} in`} />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse">
                <thead className="border-b border-border">
                  <tr>
                    <Th>Church</Th>
                    <Th className="text-right">Expected</Th>
                    <Th className="text-right">Registered</Th>
                    <Th>Submitted</Th>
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
                          <Meter value={registered} total={church.expected} tone={registered > church.expected ? "amber" : "ink"} />
                        </Td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : null}

        {tab === "export" ? (
          <div className="grid gap-4 px-4 py-4 lg:grid-cols-[320px_minmax(0,1fr)]">
            <div className="space-y-3">
              <Field
                label="File headers"
                htmlFor="canva-headers"
                hint="Headers must match the configured Canva schema exactly. Edit them to test the gate."
              >
                <input
                  id="canva-headers"
                  value={exportHeaders}
                  onChange={(event) => setExportHeaders(event.target.value)}
                  className={fieldClass}
                />
              </Field>
              <div className="rounded-lg border border-border bg-muted/20 px-3 py-2.5">
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-muted-foreground">Configured schema</p>
                <p className="mt-1 font-mono text-[0.68rem] leading-5 text-foreground">{state.config.canvaHeaders}</p>
              </div>
              {headersMatch ? (
                <p className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-[0.7rem] text-muted-foreground">
                  Headers match. {canvaRows.length} rows will export in chunks of {state.config.maxRowsPerFile}.
                </p>
              ) : (
                <div className="rounded-lg border border-destructive/40 bg-destructive/5 px-3 py-2 text-[0.7rem] leading-5 text-destructive">
                  <p className="flex items-center gap-1.5 font-medium">
                    <AlertTriangle className="size-3.5" aria-hidden="true" />
                    Download blocked
                  </p>
                  {missing.length ? <p className="mt-1">Missing: {missing.join(", ")}</p> : null}
                  {extra.length ? <p className="mt-1">Unexpected: {extra.join(", ")}</p> : null}
                </div>
              )}
              <Button type="button" size="sm" onClick={downloadCanva} disabled={!headersMatch || canvaRows.length === 0} className="w-full">
                <Download aria-hidden="true" />
                Download Canva file{canvaRows.length > state.config.maxRowsPerFile ? "s" : ""}
              </Button>
            </div>

            <div className="min-w-0">
              <p className="mb-2 font-mono text-[0.6rem] uppercase tracking-[0.1em] text-muted-foreground">Preview · first 5 rows</p>
              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full border-collapse">
                  <thead className="border-b border-border bg-muted/30">
                    <tr>
                      {schema.map((header) => (
                        <Th key={header}>{header}</Th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {canvaRows.slice(0, 5).map((row, index) => (
                      <tr key={index}>
                        {schema.map((header) => (
                          <Td key={header} className="whitespace-nowrap text-[0.72rem] text-muted-foreground">{row[header] || "—"}</Td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-[0.68rem] text-muted-foreground">
                The system produces the bulk-create file; nametags and meal stubs are rendered later in Canva.
              </p>
            </div>
          </div>
        ) : null}
      </Panel>
    </AppShell>
  );
}
