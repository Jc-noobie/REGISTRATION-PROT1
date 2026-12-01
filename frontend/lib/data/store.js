"use client";

import { useSyncExternalStore } from "react";
import { SEED_STATE } from "@/lib/data/seed";

const STORAGE_KEY = "mcc.register.v1";

let cachedRaw;
let cachedState = SEED_STATE;
const listeners = new Set();

function nowLabel() {
  return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
}

function read() {
  if (typeof window === "undefined") return SEED_STATE;

  let raw = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    raw = null;
  }

  if (raw === cachedRaw) return cachedState;
  cachedRaw = raw;

  if (!raw) {
    cachedState = SEED_STATE;
    return cachedState;
  }

  try {
    cachedState = JSON.parse(raw);
  } catch {
    cachedState = SEED_STATE;
  }
  return cachedState;
}

function write(next) {
  cachedState = next;
  try {
    cachedRaw = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, cachedRaw);
  } catch {
    cachedRaw = undefined;
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getServerSnapshot() {
  return SEED_STATE;
}

export function useAppState() {
  return useSyncExternalStore(subscribe, read, getServerSnapshot);
}

export function getState() {
  return read();
}

function commit(mutator) {
  const state = read();
  const next = mutator(structuredClone(state));
  next.audit = next.audit ?? [];
  write(next);
}

function log(entry, actor, action, subject, note) {
  entry.audit = [
    { id: `a-${Date.now()}-${Math.round(Math.random() * 1e4)}`, at: nowLabel(), actor, action, subject, note },
    ...(entry.audit ?? []),
  ];
}

export function checkIn(id, actor = "Ana Dela Cruz") {
  commit((state) => {
    const person = state.attendees.find((item) => item.id === id);
    if (!person || person.present) return state;
    person.present = true;
    person.presentBy = actor;
    person.presentAt = nowLabel();
    log(state, actor, "Checked in", person.name, "Event-day receiving");
    return state;
  });
}

export function undoCheckIn(id, actor = "Ana Dela Cruz") {
  commit((state) => {
    const person = state.attendees.find((item) => item.id === id);
    if (!person) return state;
    person.present = false;
    person.presentBy = null;
    person.presentAt = null;
    log(state, actor, "Undid check-in", person.name, "Reversible receiving action");
    return state;
  });
}

export function markPaid(id, actor = "Mark Bautista") {
  commit((state) => {
    const person = state.attendees.find((item) => item.id === id);
    if (!person || person.paid) return state;
    person.paid = true;
    log(state, actor, "Marked paid", person.name, "Payment flag only");
    return state;
  });
}

export function unmarkPaid(id, actor = "Mark Bautista") {
  commit((state) => {
    const person = state.attendees.find((item) => item.id === id);
    if (!person) return state;
    person.paid = false;
    log(state, actor, "Unmarked paid", person.name, "Reversible payment action");
    return state;
  });
}

export function assignRoom(id, areaId, actor = "Paulo Reyes") {
  const state = read();
  const person = state.attendees.find((item) => item.id === id);
  const area = state.lodgingAreas.find((item) => item.id === areaId);
  if (!person || !area) return { ok: false, reason: "Attendee or area not found." };

  const occupied = state.attendees.filter((item) => item.roomId === area.id && item.id !== id).length;
  if (occupied >= area.capacity) {
    return { ok: false, reason: `${area.name} is full (${occupied}/${area.capacity}).` };
  }
  if (area.gender !== "any" && area.gender !== person.gender) {
    return { ok: false, reason: `${area.name} is a ${area.gender} area; ${person.name} cannot be assigned there.` };
  }

  commit((draft) => {
    const target = draft.attendees.find((item) => item.id === id);
    target.roomId = areaId;
    log(draft, actor, "Assigned lodging", target.name, `${area.name} · ${area.wing}`);
    return draft;
  });
  return { ok: true };
}

export function unassignRoom(id, actor = "Paulo Reyes") {
  commit((state) => {
    const person = state.attendees.find((item) => item.id === id);
    if (!person) return state;
    person.roomId = null;
    log(state, actor, "Cleared lodging", person.name, "Attendee returned to unassigned");
    return state;
  });
}

export function confirmPrint(ids, actor = "Ruth Mendoza") {
  commit((state) => {
    const names = [];
    state.attendees.forEach((person) => {
      if (ids.includes(person.id) && !person.printed) {
        person.printed = true;
        names.push(person.name);
      }
    });
    if (names.length) {
      log(state, actor, "Printed ID + 5 stubs", `${names.length} attendees`, "Bulk confirm · ID nametag with 5 meal stubs each");
    }
    return state;
  });
}

export function confirmPrep(ids, actor = "Ben Aquino") {
  commit((state) => {
    const names = [];
    state.attendees.forEach((person) => {
      if (ids.includes(person.id) && person.printed && !person.prepped) {
        person.prepped = true;
        names.push(person.name);
      }
    });
    if (names.length) {
      log(state, actor, "Cut and prepped", `${names.length} attendees`, "ID + 5 stubs prepared as one unit");
    }
    return state;
  });
}

export function release(ids, actor = "Carla Domingo") {
  const state = read();
  const blocked = ids.filter((id) => {
    const person = state.attendees.find((item) => item.id === id);
    return person && !person.printed;
  });
  if (blocked.length) {
    return { ok: false, reason: "Release needs the ID print confirmed first. Some selected attendees are not printed." };
  }

  commit((draft) => {
    let count = 0;
    draft.attendees.forEach((person) => {
      if (ids.includes(person.id) && person.printed && !person.released) {
        person.released = true;
        count += 1;
      }
    });
    if (count) log(draft, actor, "Released ID + 5 stubs", `${count} attendees`, "Distributed as one unit");
    return draft;
  });
  return { ok: true };
}

export function removeAttendee(id, reason, actor = "Liza Fernandez") {
  if (!reason || !reason.trim()) {
    return { ok: false, reason: "A removal reason is required." };
  }
  commit((state) => {
    const person = state.attendees.find((item) => item.id === id);
    if (!person) return state;
    state.attendees = state.attendees.filter((item) => item.id !== id);
    log(state, actor, "Removed attendee", person.name, `Reason: ${reason.trim()}`);
    return state;
  });
  return { ok: true };
}

export function addWalkIn({ name, churchId, gender, actor = "Ana Dela Cruz" }) {
  if (!name?.trim()) return { ok: false, reason: "Enter the walk-in's name." };
  const state = read();
  const normalized = name.trim().toLowerCase();
  const possible = state.attendees.find((person) => person.name.toLowerCase() === normalized);

  commit((draft) => {
    const nextNumber =
      draft.attendees.reduce((max, person) => {
        const parsed = Number(person.id.replace("ATT-", ""));
        return Number.isNaN(parsed) ? max : Math.max(max, parsed);
      }, 1000) + 1;
    draft.attendees.push({
      id: `ATT-${nextNumber}`,
      name: name.trim(),
      churchId,
      type: "walk-in",
      gender,
      batchId: "b1",
      present: true,
      presentBy: actor,
      presentAt: nowLabel(),
      paid: false,
      roomId: null,
      printed: false,
      prepped: false,
      released: false,
      registeredAt: "Jul 17",
      aiFlag: false,
    });
    log(draft, actor, "Logged walk-in", name.trim(), possible ? "Duplicate check flagged a possible match" : "Duplicate check passed");
    return draft;
  });

  return { ok: true, possibleDuplicate: possible?.name ?? null };
}

export function importAttendees(rows, { churchId, type = "member", actor = "Liza Fernandez" } = {}) {
  const clean = (rows ?? []).filter((row) => row && row.name && row.name.trim());
  if (!clean.length) return { ok: false, reason: "No usable rows found in that file." };

  commit((state) => {
    let next =
      state.attendees.reduce((max, person) => {
        const parsed = Number(person.id.replace("ATT-", ""));
        return Number.isNaN(parsed) ? max : Math.max(max, parsed);
      }, 1000) + 1;

    clean.forEach((row) => {
      state.attendees.push({
        id: `ATT-${next}`,
        name: row.name.trim(),
        churchId,
        type,
        gender: row.gender || "female",
        batchId: "b1",
        present: false,
        presentBy: null,
        presentAt: null,
        paid: false,
        roomId: null,
        printed: false,
        prepped: false,
        released: false,
        registeredAt: "Jul 10",
        aiFlag: Boolean(row.aiFlag),
      });
      next += 1;
    });

    log(state, actor, "Imported church list", `${clean.length} attendees`, `${churchId} · ${type} · demo import`);
    return state;
  });

  return { ok: true, added: clean.length };
}

export function toggleUser(id, actor = "Joel Ramos") {
  commit((state) => {
    const user = state.users.find((item) => item.id === id);
    if (!user) return state;
    user.status = user.status === "active" ? "disabled" : "active";
    log(state, actor, user.status === "active" ? "Enabled user" : "Disabled user", user.name, user.role);
    return state;
  });
}

export function updateConfig(partial, actor = "Joel Ramos") {
  commit((state) => {
    state.config = { ...state.config, ...partial };
    log(state, actor, "Updated config", "Registration settings", Object.keys(partial).join(", "));
    return state;
  });
}
