"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/ledger";
import { clearSession } from "@/lib/data/auth";
import { churchName } from "@/lib/data/seed";
import { useAppState } from "@/lib/data/store";
import { cn } from "@/lib/utils";

const BatchContext = createContext({ batchId: "b1", setBatchId: () => {} });

export function BatchProvider({ children }) {
  const [batchId, setBatchIdState] = useState("b1");

  useEffect(() => {
    let saved = null;
    try {
      saved = window.localStorage.getItem("mcc.batch");
    } catch {
      saved = null;
    }
    if (!saved) return undefined;
    const id = window.setTimeout(() => setBatchIdState(saved), 0);
    return () => window.clearTimeout(id);
  }, []);

  function setBatchId(id) {
    setBatchIdState(id);
    try {
      window.localStorage.setItem("mcc.batch", id);
    } catch {
      /* storage unavailable */
    }
  }

  return <BatchContext.Provider value={{ batchId, setBatchId }}>{children}</BatchContext.Provider>;
}

export function useBatch() {
  return useContext(BatchContext);
}

function GlobalSearch() {
  const state = useAppState();
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);
  const wrapRef = useRef(null);

  useEffect(() => {
    function onPointer(event) {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) setQuery("");
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, []);

  const term = query.trim().toLowerCase();
  const matches = term
    ? state.attendees
        .filter((person) => {
          const church = churchName(state, person.churchId).toLowerCase();
          return person.name.toLowerCase().includes(term) || church.includes(term) || person.id.toLowerCase().includes(term);
        })
        .slice(0, 6)
    : [];

  return (
    <div ref={wrapRef} className="relative flex-1 md:max-w-xs">
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Find a name or church"
        aria-label="Global quick search"
        className="h-8 w-full rounded-lg border border-border bg-background px-2.5 text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-search-cancel-button]:hidden"
      />
      {term ? (
        <div className="absolute top-10 right-0 left-0 z-50 overflow-hidden rounded-lg border border-border bg-popover shadow-md">
          {matches.length === 0 ? (
            <p className="px-3 py-4 text-xs text-muted-foreground">No attendee or church matches “{query}”.</p>
          ) : (
            <ul className="divide-y divide-border">
              {matches.map((person) => (
                <li key={person.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(openId === person.id ? null : person.id)}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left transition-colors hover:bg-muted/60"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium text-foreground">{person.name}</span>
                      <span className="block truncate text-[0.68rem] text-muted-foreground">{churchName(state, person.churchId)}</span>
                    </span>
                    <span className="font-mono text-[0.62rem] text-muted-foreground">{person.id.replace("ATT-", "")}</span>
                  </button>
                  {openId === person.id ? (
                    <div className="flex flex-wrap gap-1.5 bg-muted/40 px-3 py-2">
                      <StatusBadge tone={person.present ? "ink" : "idle"}>{person.present ? "Present" : "Absent"}</StatusBadge>
                      <StatusBadge tone={person.paid ? "ink" : "amber"}>{person.paid ? "Paid" : "Unpaid"}</StatusBadge>
                      <StatusBadge tone={person.roomId ? "ink" : "amber"}>{person.roomId ? "Lodged" : "No room"}</StatusBadge>
                      <StatusBadge tone={person.released ? "ink" : person.printed ? "blue" : "idle"}>
                        {person.released ? "Released" : person.printed ? "Printed" : "Not printed"}
                      </StatusBadge>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}

export function AppShell({ station, children, footer }) {
  const router = useRouter();
  const state = useAppState();
  const { batchId, setBatchId } = useBatch();
  const currentBatch = state.batches.find((batch) => batch.id === batchId) ?? state.batches[0];

  function signOut() {
    clearSession();
    router.push("/login");
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center gap-3 px-4 py-2.5 pr-16 lg:px-8 lg:pr-16">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-foreground">
              <span className="font-mono text-[0.6rem] font-semibold tracking-[0.08em]">MCC</span>
            </div>
            <div className="hidden leading-tight sm:block">
              <p className="text-sm font-medium">Manila Central Church</p>
              <p className="font-mono text-[0.58rem] uppercase tracking-[0.14em] text-muted-foreground">Retreat registration</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <label htmlFor="batch-select" className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted-foreground">
              Batch
            </label>
            <select
              id="batch-select"
              value={batchId}
              onChange={(event) => setBatchId(event.target.value)}
              className="h-8 max-w-[15rem] rounded-lg border border-border bg-background px-2 text-xs font-medium text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {state.batches.map((batch) => (
                <option key={batch.id} value={batch.id}>
                  {batch.name}
                </option>
              ))}
            </select>
            <span className={cn(
              "hidden rounded-md border px-1.5 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.1em] sm:inline-block",
              currentBatch.status === "open" ? "border-foreground/30 text-foreground" : "border-border text-muted-foreground",
            )}>
              {currentBatch.status}
            </span>
          </div>

          <div className="order-last flex w-full items-center gap-2 md:order-none md:ml-auto md:w-auto">
            <GlobalSearch />
            <div className="hidden items-center gap-2 rounded-lg border border-border px-2.5 py-1.5 lg:flex">
              <span className="font-mono text-[0.62rem] tabular-nums text-muted-foreground">{station.index}</span>
              <span className="h-3 w-px bg-border" />
              <span className="text-xs font-medium text-foreground">{station.role}</span>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={signOut} className="shrink-0">
              <LogOut aria-hidden="true" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 lg:px-8 lg:py-8">{children}</main>

      {footer ? <footer className="border-t border-border">{footer}</footer> : null}
    </div>
  );
}

export function PageIntro({ title, description, meta, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p> : null}
        {meta ? <div className="mt-2 flex flex-wrap items-center gap-2">{meta}</div> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}
