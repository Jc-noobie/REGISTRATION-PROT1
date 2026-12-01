"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { AppShell, PageIntro, useBatch } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { EmptyState, Meter, Panel, PanelHead, StatusBadge, fieldClass } from "@/components/ui/ledger";
import { churchName } from "@/lib/data/seed";
import { occupancy, scopedAttendees, unassigned } from "@/lib/data/metrics";
import { assignRoom, unassignRoom, useAppState } from "@/lib/data/store";
import { cn } from "@/lib/utils";

function genderLabel(gender) {
  if (gender === "any") return "Any";
  return gender === "female" ? "Ladies" : "Men";
}

export function TallyView({ station }) {
  const state = useAppState();
  const { batchId } = useBatch();
  const [openArea, setOpenArea] = useState(null);
  const [choices, setChoices] = useState({});
  const [errors, setErrors] = useState({});
  const [suggested, setSuggested] = useState({});

  const areas = occupancy(state);
  const waiting = unassigned(state, batchId);
  const people = scopedAttendees(state, batchId);
  const lodged = people.filter((person) => person.roomId).length;
  const fullAreas = areas.filter((area) => area.full).length;

  function eligibleFor(person) {
    return areas.filter((area) => (area.gender === "any" || area.gender === person.gender) && !area.full);
  }

  function suggest(person) {
    const eligible = eligibleFor(person);
    if (eligible.length === 0) {
      setErrors((current) => ({ ...current, [person.id]: `${person.name} has no compatible area with space left.` }));
      return;
    }
    const pick = [...eligible].sort((a, b) => b.capacity - b.occupied - (a.capacity - a.occupied))[0];
    setChoices((current) => ({ ...current, [person.id]: pick.id }));
    setSuggested((current) => ({ ...current, [person.id]: pick.name }));
    setErrors((current) => ({ ...current, [person.id]: null }));
  }

  function assign(person) {
    const areaId = choices[person.id];
    if (!areaId) {
      setErrors((current) => ({ ...current, [person.id]: "Choose an area first." }));
      return;
    }
    const result = assignRoom(person.id, areaId);
    if (!result.ok) {
      setErrors((current) => ({ ...current, [person.id]: result.reason }));
      return;
    }
    setErrors((current) => ({ ...current, [person.id]: null }));
    setSuggested((current) => ({ ...current, [person.id]: null }));
  }

  return (
    <AppShell station={station}>
      <PageIntro
        title="Lodging & occupancy"
        description="Assign each attendee to a bed. Capacity and gender are checked the moment you assign, so a rule cannot be broken by accident."
        meta={
          <>
            <StatusBadge tone="ink">{lodged} lodged</StatusBadge>
            <StatusBadge tone={waiting.length ? "amber" : "ink"}>{waiting.length} unassigned</StatusBadge>
            {fullAreas ? <StatusBadge tone="danger">{fullAreas} full</StatusBadge> : null}
            <span className="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-muted-foreground">Synthetic demo data</span>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Panel>
          <PanelHead title="Areas" meta={`${areas.length} areas`} />
          <ul className="divide-y divide-border">
            {areas.map((area) => {
              const open = openArea === area.id;
              return (
                <li key={area.id}>
                  <button
                    type="button"
                    onClick={() => setOpenArea(open ? null : area.id)}
                    aria-expanded={open}
                    className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium text-foreground">{area.name}</p>
                        <span className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-muted-foreground">{genderLabel(area.gender)}</span>
                        {area.full ? <StatusBadge tone="danger">Full</StatusBadge> : null}
                      </div>
                      <div className="mt-1.5 flex items-center gap-3">
                        <Meter value={area.occupied} total={area.capacity} tone={area.full ? "amber" : "ink"} className="max-w-xs" />
                        <span className="font-mono text-[0.68rem] tabular-nums text-muted-foreground">{area.occupied}/{area.capacity}</span>
                      </div>
                    </div>
                    <span className="text-[0.66rem] text-muted-foreground">{area.wing}</span>
                  </button>
                  {open ? (
                    <div className="border-t border-border bg-muted/20 px-4 py-2">
                      {area.residents.length === 0 ? (
                        <p className="text-[0.7rem] text-muted-foreground">No one assigned yet.</p>
                      ) : (
                        <ul className="divide-y divide-border/70">
                          {area.residents.map((person) => (
                            <li key={person.id} className="flex items-center justify-between gap-2 py-1.5">
                              <span className="min-w-0">
                                <span className="block truncate text-xs text-foreground">{person.name}</span>
                                <span className="block truncate text-[0.64rem] text-muted-foreground">{churchName(state, person.churchId)}</span>
                              </span>
                              <Button type="button" variant="ghost" size="xs" onClick={() => unassignRoom(person.id)}>
                                Free bed
                              </Button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
          <div className="grid grid-cols-3 gap-px border-t border-border bg-border">
            {[
              { label: "Ladies wing", ids: ["ladies-a", "ladies-b"] },
              { label: "Men's wing", ids: ["men-c", "men-d", "annex-hall"] },
              { label: "Any", ids: ["family-1"] },
            ].map((wing) => {
              const list = areas.filter((area) => wing.ids.includes(area.id));
              const occupied = list.reduce((sum, area) => sum + area.occupied, 0);
              const capacity = list.reduce((sum, area) => sum + area.capacity, 0);
              return (
                <div key={wing.label} className="bg-card px-4 py-3">
                  <p className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-muted-foreground">{wing.label}</p>
                  <p className="mt-1 font-mono text-sm tabular-nums text-foreground">
                    {occupied}<span className="text-muted-foreground">/{capacity}</span>
                  </p>
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel>
          <PanelHead title="Unassigned" meta={`${waiting.length} waiting`} />
          {waiting.length === 0 ? (
            <EmptyState title="Everyone has a bed">
              Every attendee in this batch is lodged. New walk-ins land here automatically.
            </EmptyState>
          ) : (
            <ul className="divide-y divide-border">
              {waiting.map((person) => {
                const options = areas;
                return (
                  <li key={person.id} className="px-4 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{person.name}</p>
                        <p className="truncate text-[0.68rem] text-muted-foreground">
                          {churchName(state, person.churchId)} · <span className="capitalize">{person.type}</span> · <span className="capitalize">{person.gender}</span>
                        </p>
                      </div>
                      <Button type="button" variant="outline" size="xs" onClick={() => suggest(person)}>
                        <Sparkles aria-hidden="true" />
                        Suggest
                      </Button>
                    </div>
                    <div className="mt-2 flex items-center gap-1.5">
                      <select
                        value={choices[person.id] ?? ""}
                        onChange={(event) => setChoices((current) => ({ ...current, [person.id]: event.target.value }))}
                        aria-label={`Assign ${person.name} to an area`}
                        className={cn(fieldClass, "h-8 text-xs")}
                      >
                        <option value="">Choose an area</option>
                        {options.map((area) => {
                          const blocked = (area.gender !== "any" && area.gender !== person.gender) || area.full;
                          return (
                            <option key={area.id} value={area.id} disabled={blocked}>
                              {area.name}
                              {area.full ? " · full" : area.gender !== "any" && area.gender !== person.gender ? " · wrong wing" : ` · ${area.capacity - area.occupied} free`}
                            </option>
                          );
                        })}
                      </select>
                      <Button type="button" size="xs" onClick={() => assign(person)}>
                        Assign
                      </Button>
                    </div>
                    {suggested[person.id] ? (
                      <p className="mt-1.5 text-[0.66rem] text-muted-foreground">Suggested {suggested[person.id]} — review, then assign.</p>
                    ) : null}
                    {errors[person.id] ? <p className="mt-1.5 text-[0.66rem] text-destructive">{errors[person.id]}</p> : null}
                  </li>
                );
              })}
            </ul>
          )}
          <div className="border-t border-border px-4 py-2.5">
            <p className="text-[0.68rem] leading-5 text-muted-foreground">
              Capacity and gender rules are enforced at assignment. A removed attendee frees their bed automatically.
            </p>
          </div>
        </Panel>
      </div>
    </AppShell>
  );
}
