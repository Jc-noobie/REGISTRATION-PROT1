"use client";

import { useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { clearSession, getServerSessionSnapshot, getSessionSnapshot, subscribeSession } from "@/lib/data/auth";

function Row({ label, value, mono = false }) {
  return (
    <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between">
      <dt className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">{label}</dt>
      <dd className={mono ? "font-mono text-xs text-foreground" : "text-sm text-foreground"}>{value}</dd>
    </div>
  );
}

export function StationPlaceholder({ station }) {
  const router = useRouter();
  const session = useSyncExternalStore(subscribeSession, getSessionSnapshot, getServerSessionSnapshot);
  const signedIn = session?.stationId === station.id;

  function signOut() {
    clearSession();
    router.push("/login");
  }

  return (
    <main className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-4 pr-16 lg:px-10 lg:pr-16">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-foreground">
              <span className="font-mono text-[0.6rem] font-semibold tracking-[0.08em]">MCC</span>
            </div>
            <div className="leading-tight">
              <p className="text-sm font-medium">Manila Central Church</p>
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-muted-foreground">
                Retreat registration
              </p>
            </div>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={signOut}>
            <LogOut aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </header>

      <section className="mx-auto w-full max-w-5xl flex-1 px-6 py-14 lg:px-10">
        <h1 className="text-4xl font-semibold tracking-[-0.02em] text-balance">{station.role}</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
          {station.mandate}. This station&rsquo;s working view has not been built yet; this placeholder confirms the
          sign-in landed on the right station.
        </p>

        <div className="mt-8 flex items-center gap-2">
          <span className="font-mono text-xs tabular-nums text-muted-foreground">{station.index}</span>
          <span className="h-px flex-1 bg-border" />
          <span className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">
            {signedIn ? "Signed in" : "Not signed in"}
          </span>
        </div>

        <dl className="mt-10 divide-y divide-border border-y border-border">
          <Row label="Station" value={`${station.index} · ${station.role}`} />
          <Row
            label="Signed in as"
            value={signedIn ? `${session.name} (${session.email})` : "No active session for this station"}
            mono={signedIn}
          />
          <Row label="Account" value={signedIn ? "Seeded prototype account" : "—"} />
          <Row label="Route" value={station.route} mono />
        </dl>

        {signedIn ? (
          <p className="mt-6 text-xs leading-5 text-muted-foreground">
            The seeded data layer is in place. When the real views arrive, they replace this page without changing the
            sign-in flow.
          </p>
        ) : (
          <p className="mt-6 text-xs leading-5 text-muted-foreground">
            <Link href="/login" className="font-medium text-foreground underline underline-offset-4">
              Sign in at the register
            </Link>{" "}
            to open this station with its seeded account.
          </p>
        )}
      </section>
    </main>
  );
}
