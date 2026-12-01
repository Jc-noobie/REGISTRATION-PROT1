import { findStation } from "@/lib/data/accounts";

const SESSION_KEY = "mcc.session";

let cachedRaw;
let cachedSession = null;
const listeners = new Set();

function notify() {
  listeners.forEach((listener) => listener());
}

export function signIn({ stationId, email, password }) {
  const station = findStation(stationId);

  if (!station) {
    return { ok: false, field: "station", message: "Choose your station before signing in." };
  }

  if (!email.trim()) {
    return { ok: false, field: "email", message: "Enter the email for this station." };
  }

  if (email.trim().toLowerCase() !== station.email) {
    return { ok: false, field: "email", message: "That email does not match this station's seeded account." };
  }

  if (!password) {
    return { ok: false, field: "password", message: "Enter the password for this station." };
  }

  if (password !== station.password) {
    return { ok: false, field: "password", message: "Incorrect password. Check the seeded credentials below." };
  }

  return {
    ok: true,
    user: {
      stationId: station.id,
      role: station.role,
      name: station.name,
      email: station.email,
      route: station.route,
    },
  };
}

export function saveSession(user) {
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } catch {
    /* storage unavailable in private mode */
  }
  cachedRaw = undefined;
  notify();
}

export function readSession() {
  return getSessionSnapshot();
}

export function getSessionSnapshot() {
  if (typeof window === "undefined") return null;

  let raw = null;
  try {
    raw = window.localStorage.getItem(SESSION_KEY);
  } catch {
    raw = null;
  }

  if (raw === cachedRaw) return cachedSession;
  cachedRaw = raw;

  try {
    cachedSession = raw ? JSON.parse(raw) : null;
  } catch {
    cachedSession = null;
  }

  return cachedSession;
}

export function getServerSessionSnapshot() {
  return null;
}

export function subscribeSession(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function clearSession() {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    /* storage unavailable in private mode */
  }
  cachedRaw = undefined;
  notify();
}
