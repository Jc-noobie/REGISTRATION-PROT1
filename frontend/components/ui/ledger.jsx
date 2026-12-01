"use client";

import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export const fieldClass =
  "h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50";

export const selectClass =
  "h-8 rounded-lg border border-border bg-background px-2 text-xs font-medium text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function Panel({ className, children, as: Tag = "section" }) {
  return <Tag className={cn("rounded-xl border border-border bg-card", className)}>{children}</Tag>;
}

export function PanelHead({ title, meta, action, className }) {
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3", className)}>
      <div className="flex items-baseline gap-2">
        <h2 className="text-sm font-semibold tracking-[-0.01em] text-foreground">{title}</h2>
        {meta ? <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted-foreground">{meta}</span> : null}
      </div>
      {action ? <div className="flex items-center gap-2">{action}</div> : null}
    </div>
  );
}

const toneDot = {
  ink: "bg-foreground",
  amber: "bg-chart-1",
  blue: "bg-chart-2",
  danger: "bg-destructive",
  idle: "bg-muted-foreground/50",
};

export function StatusBadge({ tone = "idle", children }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-1.5 py-0.5 text-[0.7rem] font-medium text-foreground">
      <span className={cn("size-1.5 shrink-0 rounded-full", toneDot[tone])} aria-hidden="true" />
      {children}
    </span>
  );
}

const toneFill = {
  ink: "bg-foreground",
  amber: "bg-chart-1",
  blue: "bg-chart-2",
  danger: "bg-destructive",
  muted: "bg-muted-foreground/40",
};

export function Meter({ value, total, tone = "ink", className }) {
  const pct = total > 0 ? Math.min(100, Math.max(0, Math.round((value / total) * 100))) : 0;
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-sm bg-muted", className)} role="presentation">
      <div className={cn("h-full rounded-sm transition-[width] duration-300", toneFill[tone])} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function SearchField({ value, onChange, placeholder = "Search", label = "Search", autoFocus = false }) {
  return (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
        autoFocus={autoFocus}
        className={cn(fieldClass, "pl-8 pr-8 [&::-webkit-search-cancel-button]:hidden")}
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute top-1/2 right-1 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 px-6 py-12 text-center">
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="max-w-sm text-xs leading-5 text-muted-foreground">{children}</p>
    </div>
  );
}

export function Field({ label, hint, htmlFor, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {hint ? <p className="mt-1 text-[0.7rem] text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function Th({ children, className }) {
  return (
    <th className={cn("px-3 py-2 text-left font-mono text-[0.62rem] font-medium uppercase tracking-[0.12em] text-muted-foreground", className)}>
      {children}
    </th>
  );
}

export function Td({ children, className, mono = false }) {
  return <td className={cn("px-3 py-2 text-sm text-foreground", mono && "font-mono text-xs tabular-nums", className)}>{children}</td>;
}
