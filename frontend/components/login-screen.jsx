"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Eye, EyeOff } from "lucide-react";
import { SEED_PASSWORD, STATIONS, findStation } from "@/lib/data/accounts";
import { saveSession, signIn } from "@/lib/data/auth";
import { cn } from "@/lib/utils";

const fieldClass =
  "h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50";

export function LoginScreen() {
  const router = useRouter();
  const [stationId, setStationId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(false);

  const activeStation = findStation(stationId);

  function selectStation(station) {
    setStationId(station.id);
    setEmail(station.email);
    setPassword(station.password);
    setError(null);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const result = signIn({ stationId, email, password });

    if (!result.ok) {
      setError(result);
      return;
    }

    saveSession(result.user);
    setPending(true);
    router.push(result.user.route);
  }

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <div className="mx-auto grid min-h-dvh w-full max-w-[1240px] grid-cols-1 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <section className="flex flex-col justify-between border-b border-border px-6 py-6 lg:border-r lg:border-b-0 lg:px-12 lg:py-12">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-foreground">
                <span className="font-mono text-[0.7rem] font-semibold tracking-[0.08em]">MCC</span>
              </div>
              <div className="leading-tight">
                <p className="text-sm font-medium">Manila Central Church</p>
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">
                  Philippine Life Word Mission
                </p>
              </div>
            </div>

            <h1 className="mt-6 text-3xl font-semibold tracking-[-0.02em] text-balance sm:text-4xl lg:mt-10 lg:text-5xl">
              Sign the register.
            </h1>
            <p className="mt-4 hidden max-w-sm text-sm leading-6 text-muted-foreground lg:block">
              Every retreat starts with a name in the book. Choose your station, then sign in to reach the work you own.
            </p>

            <div className="mt-10 hidden lg:block">
              <div className="flex items-baseline justify-between border-b border-foreground pb-2">
                <p className="font-mono text-[0.7rem] uppercase tracking-[0.14em]">Stations</p>
                <p className="font-mono text-[0.7rem] tabular-nums text-muted-foreground">09</p>
              </div>
              <ol>
                {STATIONS.map((station) => {
                  const active = station.id === stationId;
                  return (
                    <li key={station.id}>
                      <button
                        type="button"
                        onClick={() => selectStation(station)}
                        aria-pressed={active}
                        className={cn(
                          "flex w-full items-center gap-3 border-b border-border py-2 text-left transition-colors hover:bg-muted/70",
                          active && "bg-muted/70",
                        )}
                      >
                        <span
                          className={cn(
                            "font-mono text-[0.7rem] tabular-nums",
                            active ? "text-foreground" : "text-muted-foreground",
                          )}
                        >
                          {station.index}
                        </span>
                        <span
                          className={cn(
                            "flex-1 text-xs font-medium",
                            active ? "text-foreground" : "text-muted-foreground",
                          )}
                        >
                          {station.role}
                        </span>
                        {active ? <Check className="size-3.5" aria-hidden="true" /> : null}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          <div className="mt-10 hidden items-center justify-between border-t border-border pt-4 lg:flex">
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">
              PLWM Summer Retreat
            </p>
            <p className="font-mono text-[0.65rem] tabular-nums text-muted-foreground">2026</p>
          </div>
        </section>

        <section className="flex items-center px-6 py-8 lg:px-16 lg:py-12">
          <div className="w-full max-w-[460px]">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-lg font-semibold tracking-[-0.01em]">Station sign-in</h2>
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">Seeded</p>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Choose your station, then confirm the seeded account that sits behind it.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5 lg:mt-8 lg:space-y-6">
              <fieldset>
                <legend className="text-xs font-medium text-foreground">Station</legend>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {STATIONS.map((station) => {
                    const active = station.id === stationId;
                    return (
                      <button
                        key={station.id}
                        type="button"
                        onClick={() => selectStation(station)}
                        aria-pressed={active}
                        className={cn(
                          "flex min-h-[52px] flex-col items-start justify-between rounded-lg border px-2.5 py-2 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:min-h-[56px]",
                          active
                            ? "border-foreground bg-foreground text-background"
                            : "border-border bg-background hover:bg-muted",
                        )}
                      >
                        <span
                          className={cn(
                            "font-mono text-[0.65rem] tabular-nums",
                            active ? "text-background/70" : "text-muted-foreground",
                          )}
                        >
                          {station.index}
                        </span>
                        <span className="text-xs font-medium leading-tight">{station.role}</span>
                      </button>
                    );
                  })}
                </div>
                {error?.field === "station" ? (
                  <p role="alert" className="mt-2 text-xs text-destructive">
                    {error.message}
                  </p>
                ) : null}
              </fieldset>

              <div className="space-y-4">
                <div>
                  <label htmlFor="email" className="text-xs font-medium text-foreground">
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    inputMode="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (error) setError(null);
                    }}
                    aria-invalid={error?.field === "email"}
                    aria-describedby={error?.field === "email" ? "email-error" : undefined}
                    placeholder="you@mccretreat.org"
                    className={cn(fieldClass, "mt-1.5", error?.field === "email" && "border-destructive")}
                  />
                  {error?.field === "email" ? (
                    <p id="email-error" role="alert" className="mt-1.5 text-xs text-destructive">
                      {error.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="password" className="text-xs font-medium text-foreground">
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        if (error) setError(null);
                      }}
                      aria-invalid={error?.field === "password"}
                      aria-describedby={error?.field === "password" ? "password-error" : undefined}
                      placeholder="Seeded password"
                      className={cn(fieldClass, "pr-10", error?.field === "password" && "border-destructive")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      aria-pressed={showPassword}
                      className="absolute top-1 right-1 flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                  {error?.field === "password" ? (
                    <p id="password-error" role="alert" className="mt-1.5 text-xs text-destructive">
                      {error.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <p className="hidden rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs leading-5 text-muted-foreground sm:block">
                {activeStation ? (
                  <>
                    Filled from the <span className="font-medium text-foreground">{activeStation.role}</span> seed
                    account — {activeStation.mandate.toLowerCase()}. You can edit it.
                  </>
                ) : (
                  "Select a station to fill its seeded account automatically."
                )}
              </p>

              <button
                type="submit"
                disabled={pending}
                className="flex h-10 w-full items-center justify-between rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/80 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
              >
                <span>{pending ? "Signing in…" : "Sign in"}</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </form>

            <details className="group mt-8 border-t border-border pt-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-medium text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                <span>Prototype credentials</span>
                <span className="font-mono text-[0.65rem] tabular-nums text-muted-foreground">09 seeded</span>
              </summary>
              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                All seeded accounts share the password{" "}
                <code className="rounded-sm bg-muted px-1 py-0.5 font-mono text-[0.7rem] text-foreground">
                  {SEED_PASSWORD}
                </code>
                . Choose <span className="font-medium text-foreground">Use</span> to fill a station.
              </p>
              <ul className="mt-3 divide-y divide-border border-y border-border">
                {STATIONS.map((station) => (
                  <li key={station.id} className="flex items-center gap-3 py-1.5">
                    <span className="font-mono text-[0.65rem] tabular-nums text-muted-foreground">{station.index}</span>
                    <span className="flex-1 truncate font-mono text-[0.7rem] text-foreground">{station.email}</span>
                    <button
                      type="button"
                      onClick={() => selectStation(station)}
                      className="rounded-md px-1.5 py-0.5 text-xs font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      Use
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </section>
      </div>
    </main>
  );
}
