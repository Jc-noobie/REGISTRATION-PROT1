export const BATCHES = [
  {
    id: "b1",
    name: "Summer Retreat 2026 · Batch 1",
    dates: "Jul 17–19, 2026",
    cap: 3000,
    status: "open",
  },
  {
    id: "b2",
    name: "Summer Retreat 2026 · Batch 2",
    dates: "Aug 7–9, 2026",
    cap: 3000,
    status: "upcoming",
  },
];

export const CHURCHES = [
  { id: "mcc", name: "Manila Central Church", submitted: true, submittedAt: "Jul 02", expected: 48 },
  { id: "qc", name: "Quezon City Church", submitted: true, submittedAt: "Jul 03", expected: 36 },
  { id: "caloocan", name: "Caloocan Church", submitted: true, submittedAt: "Jul 04", expected: 28 },
  { id: "pasig", name: "Pasig Church", submitted: true, submittedAt: "Jul 05", expected: 22 },
  { id: "makati", name: "Makati Church", submitted: true, submittedAt: "Jul 05", expected: 19 },
  { id: "taguig", name: "Taguig Church", submitted: false, submittedAt: null, expected: 24 },
  { id: "antipolo", name: "Antipolo Church", submitted: true, submittedAt: "Jul 06", expected: 31 },
  { id: "marikina", name: "Marikina Church", submitted: false, submittedAt: null, expected: 17 },
  { id: "valenzuela", name: "Valenzuela Church", submitted: true, submittedAt: "Jul 07", expected: 26 },
  { id: "laspinas", name: "Las Piñas Church", submitted: false, submittedAt: null, expected: 21 },
  { id: "paranaque", name: "Parañaque Church", submitted: true, submittedAt: "Jul 08", expected: 18 },
  { id: "sanjuan", name: "San Juan Church", submitted: true, submittedAt: "Jul 08", expected: 14 },
];

export const LODGING_AREAS = [
  { id: "ladies-a", name: "Dormitory A", wing: "Ladies wing", capacity: 30, gender: "female" },
  { id: "ladies-b", name: "Dormitory B", wing: "Ladies wing", capacity: 24, gender: "female" },
  { id: "men-c", name: "Dormitory C", wing: "Men's wing", capacity: 36, gender: "male" },
  { id: "men-d", name: "Dormitory D", wing: "Men's wing", capacity: 20, gender: "male" },
  { id: "family-1", name: "Family Room 1", wing: "Annex", capacity: 6, gender: "any" },
  { id: "annex-hall", name: "Annex Hall", wing: "Men's overflow", capacity: 50, gender: "male" },
];

const P = (n, name, churchId, type, gender, extra = {}) => ({
  id: `ATT-${1000 + n}`,
  name,
  churchId,
  type,
  gender,
  batchId: "b1",
  present: false,
  presentBy: null,
  presentAt: null,
  paid: false,
  roomId: null,
  printed: false,
  prepped: false,
  released: false,
  registeredAt: "Jul 08",
  aiFlag: false,
  ...extra,
});

export const ATTENDEES = [
  P(1, "Maria Santos", "mcc", "member", "female", { present: true, presentBy: "Ana Dela Cruz", presentAt: "07:58", paid: true, roomId: "ladies-a", printed: true, prepped: true, released: true, registeredAt: "Jul 02" }),
  P(2, "Jose dela Cruz", "mcc", "member", "male", { present: true, presentBy: "Ana Dela Cruz", presentAt: "08:04", paid: true, roomId: "men-c", printed: true, prepped: true, released: true, registeredAt: "Jul 02" }),
  P(3, "Ana Reyes", "qc", "member", "female", { present: true, presentBy: "Ana Dela Cruz", presentAt: "08:11", paid: true, roomId: "ladies-a", printed: true, prepped: true, released: true, registeredAt: "Jul 03" }),
  P(4, "Mark Bautista", "qc", "newcomer", "male", { present: true, presentBy: "Ana Dela Cruz", presentAt: "08:15", paid: true, roomId: "men-c", printed: true, prepped: true, released: true, registeredAt: "Jul 03" }),
  P(5, "Liza Fernandez", "caloocan", "member", "female", { present: true, presentBy: "Ana Dela Cruz", presentAt: "08:20", paid: true, roomId: "ladies-b", printed: true, prepped: true, released: true, registeredAt: "Jul 04" }),
  P(6, "Paulo Mendoza", "caloocan", "member", "male", { present: true, presentBy: "Ana Dela Cruz", presentAt: "08:24", paid: true, roomId: "men-c", printed: true, prepped: true, released: true, registeredAt: "Jul 04" }),
  P(7, "Ruth Aquino", "pasig", "member", "female", { present: true, presentBy: "Ana Dela Cruz", presentAt: "08:31", paid: true, roomId: "ladies-a", printed: true, prepped: true, released: true, registeredAt: "Jul 05" }),
  P(8, "Ben Villanueva", "pasig", "newcomer", "male", { present: true, presentBy: "Ana Dela Cruz", presentAt: "08:37", paid: true, roomId: "men-c", printed: true, prepped: true, released: true, registeredAt: "Jul 05" }),
  P(9, "Carla Domingo", "makati", "member", "female", { present: true, presentBy: "Ana Dela Cruz", presentAt: "08:42", paid: true, roomId: "ladies-b", printed: true, prepped: true, released: true, registeredAt: "Jul 05" }),
  P(10, "Joel Ramos", "makati", "member", "male", { present: true, presentBy: "Ana Dela Cruz", presentAt: "08:49", paid: true, roomId: "men-d", printed: true, prepped: true, registeredAt: "Jul 05" }),
  P(11, "Grace Villanueva", "mcc", "member", "female", { present: true, presentBy: "Ana Dela Cruz", presentAt: "08:55", paid: true, roomId: "ladies-a", printed: true, prepped: true, registeredAt: "Jul 02" }),
  P(12, "Noel Garcia", "antipolo", "member", "male", { present: true, presentBy: "Ana Dela Cruz", presentAt: "09:02", paid: true, roomId: "men-c", printed: true, prepped: true, registeredAt: "Jul 06" }),
  P(13, "Teresa Lim", "antipolo", "member", "female", { present: true, presentBy: "Ana Dela Cruz", presentAt: "09:08", paid: true, roomId: "ladies-b", printed: true, prepped: true, registeredAt: "Jul 06" }),
  P(14, "Rafael Cruz", "valenzuela", "newcomer", "male", { present: true, presentBy: "Ana Dela Cruz", presentAt: "09:15", paid: true, roomId: "men-d", printed: true, prepped: true, registeredAt: "Jul 07" }),
  P(15, "Irene Pascual", "valenzuela", "member", "female", { present: true, presentBy: "Ana Dela Cruz", presentAt: "09:21", paid: true, roomId: "ladies-a", printed: true, prepped: false, registeredAt: "Jul 07" }),
  P(16, "Daniel Soriano", "paranaque", "member", "male", { present: true, presentBy: "Ana Dela Cruz", presentAt: "09:27", paid: true, roomId: "men-c", printed: true, prepped: false, registeredAt: "Jul 08" }),
  P(17, "Bea Ocampo", "sanjuan", "member", "female", { present: true, presentBy: "Ana Dela Cruz", presentAt: "09:33", paid: false, roomId: "ladies-b", printed: true, prepped: false, registeredAt: "Jul 08" }),
  P(18, "Miguel Torres", "sanjuan", "newcomer", "male", { present: true, presentBy: "Ana Dela Cruz", presentAt: "09:40", paid: false, roomId: "men-c", printed: true, prepped: false, registeredAt: "Jul 08" }),
  P(19, "Joy Navarro", "mcc", "member", "female", { present: true, presentBy: "Ana Dela Cruz", presentAt: "09:46", paid: false, roomId: "ladies-a", printed: false, registeredAt: "Jul 02" }),
  P(20, "Samuel Flores", "qc", "member", "male", { present: true, presentBy: "Ana Dela Cruz", presentAt: "09:52", paid: false, roomId: "men-d", printed: false, registeredAt: "Jul 03" }),
  P(21, "Charity Manalo", "caloocan", "newcomer", "female", { paid: true, roomId: "ladies-b", printed: false, registeredAt: "Jul 04" }),
  P(22, "Emmanuel Dizon", "pasig", "member", "male", { paid: true, roomId: "men-c", printed: false, registeredAt: "Jul 05" }),
  P(23, "Faith Salazar", "makati", "member", "female", { paid: true, roomId: "ladies-a", printed: false, registeredAt: "Jul 05" }),
  P(24, "Gabriel Mercado", "antipolo", "member", "male", { paid: true, roomId: "men-c", printed: false, registeredAt: "Jul 06" }),
  P(25, "Hannah Rivera", "valenzuela", "newcomer", "female", { paid: false, roomId: "ladies-b", printed: false, registeredAt: "Jul 07", aiFlag: true }),
  P(26, "Isaac Velasco", "paranaque", "member", "male", { paid: false, roomId: null, printed: false, registeredAt: "Jul 08", aiFlag: true }),
  P(27, "Jasmine Bautista", "taguig", "member", "female", { paid: false, roomId: null, printed: false, registeredAt: "Jul 09" }),
  P(28, "Kevin Ramos", "taguig", "member", "male", { paid: false, roomId: null, printed: false, registeredAt: "Jul 09" }),
  P(29, "Lorraine Cruz", "marikina", "newcomer", "female", { paid: false, roomId: null, printed: false, registeredAt: "Jul 09" }),
  P(30, "Marlon Tiu", "marikina", "member", "male", { paid: false, roomId: null, printed: false, registeredAt: "Jul 09" }),
  P(31, "Nadine Lim", "laspinas", "member", "female", { paid: false, roomId: null, printed: false, registeredAt: "Jul 10" }),
  P(32, "Oliver Basco", "laspinas", "newcomer", "male", { paid: false, roomId: null, printed: false, registeredAt: "Jul 10" }),
  P(33, "Walk-in · Pat Reyes", "mcc", "walk-in", "female", { present: true, presentBy: "Ana Dela Cruz", presentAt: "10:05", paid: true, roomId: null, printed: false, registeredAt: "Jul 17" }),
  P(34, "Walk-in · Ron Delgado", "qc", "walk-in", "male", { present: true, presentBy: "Ana Dela Cruz", presentAt: "10:18", paid: false, roomId: null, printed: false, registeredAt: "Jul 17" }),
];

export const USERS = [
  { id: "u1", name: "Joel Ramos", role: "Dev Admin", email: "dev.admin@mccretreat.org", status: "active" },
  { id: "u2", name: "Grace Villanueva", role: "Overall In-Charge", email: "oic@mccretreat.org", status: "active" },
  { id: "u3", name: "Ana Dela Cruz", role: "Receiving", email: "receiving@mccretreat.org", status: "active" },
  { id: "u4", name: "Mark Bautista", role: "Payment", email: "payment@mccretreat.org", status: "active" },
  { id: "u5", name: "Liza Fernandez", role: "Encoding / Checking", email: "encoding@mccretreat.org", status: "active" },
  { id: "u6", name: "Paulo Reyes", role: "Tally / Lodging", email: "lodging@mccretreat.org", status: "active" },
  { id: "u7", name: "Ruth Mendoza", role: "ID Printing", email: "printing@mccretreat.org", status: "active" },
  { id: "u8", name: "Ben Aquino", role: "Cutting & Prep", email: "prep@mccretreat.org", status: "active" },
  { id: "u9", name: "Carla Domingo", role: "ID Distribution", email: "distribution@mccretreat.org", status: "active" },
];

export const SEED_AUDIT = [
  { id: "a1", at: "09:52", actor: "Ana Dela Cruz", action: "Checked in", subject: "Samuel Flores", note: "Event-day receiving" },
  { id: "a2", at: "09:46", actor: "Ana Dela Cruz", action: "Checked in", subject: "Joy Navarro", note: "Event-day receiving" },
  { id: "a3", at: "09:27", actor: "Ruth Mendoza", action: "Printed ID + 5 stubs", subject: "Daniel Soriano", note: "Batch confirm · 12 attendees" },
  { id: "a4", at: "09:15", actor: "Ana Dela Cruz", action: "Checked in", subject: "Rafael Cruz", note: "Walk-in duplicate check passed" },
  { id: "a5", at: "08:58", actor: "Liza Fernandez", action: "Removed attendee", subject: "Clarisse Uy", note: "Reason: withdrawal confirmed by coordinator" },
  { id: "a6", at: "08:40", actor: "Paulo Reyes", action: "Assigned lodging", subject: "Carla Domingo", note: "Dormitory B · Ladies wing" },
];

export const SEED_CONFIG = {
  canvaHeaders: "Full Name, Church, Age, Gender, Role, Batch",
  maxRowsPerFile: 200,
  duplicateThreshold: 0.82,
};

export const SEED_STATE = {
  batches: BATCHES,
  churches: CHURCHES,
  lodgingAreas: LODGING_AREAS,
  attendees: ATTENDEES,
  users: USERS,
  audit: SEED_AUDIT,
  config: SEED_CONFIG,
};

export function churchName(state, id) {
  return state.churches.find((church) => church.id === id)?.name ?? "—";
}

export function areaName(state, id) {
  return state.lodgingAreas.find((area) => area.id === id)?.name ?? "Unassigned";
}
