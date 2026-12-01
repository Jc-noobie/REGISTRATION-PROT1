export function scopedAttendees(state, batchId) {
  return state.attendees.filter((person) => person.batchId === batchId);
}

export function counts(state, batchId) {
  const people = scopedAttendees(state, batchId);
  return {
    registered: people.length,
    present: people.filter((p) => p.present).length,
    paid: people.filter((p) => p.paid).length,
    lodged: people.filter((p) => p.roomId).length,
    printed: people.filter((p) => p.printed).length,
    prepped: people.filter((p) => p.prepped).length,
    released: people.filter((p) => p.released).length,
    newcomers: people.filter((p) => p.type === "newcomer").length,
    walkins: people.filter((p) => p.type === "walk-in").length,
    unassigned: people.filter((p) => !p.roomId).length,
    aiFlags: people.filter((p) => p.aiFlag).length,
    unpaid: people.filter((p) => !p.paid).length,
  };
}

export function stages(state, batchId) {
  const c = counts(state, batchId);
  return [
    { key: "registered", label: "Registered", value: c.registered },
    { key: "present", label: "Checked in", value: c.present },
    { key: "paid", label: "Paid", value: c.paid },
    { key: "lodged", label: "Lodged", value: c.lodged },
    { key: "printed", label: "IDs printed", value: c.printed },
    { key: "prepped", label: "Cut & prepped", value: c.prepped },
    { key: "released", label: "Released", value: c.released },
  ];
}

export function byChurch(state, batchId) {
  const people = scopedAttendees(state, batchId);
  return state.churches
    .map((church) => {
      const rows = people.filter((p) => p.churchId === church.id);
      return {
        ...church,
        registered: rows.length,
        present: rows.filter((p) => p.present).length,
        paid: rows.filter((p) => p.paid).length,
        lodged: rows.filter((p) => p.roomId).length,
        printed: rows.filter((p) => p.printed).length,
        released: rows.filter((p) => p.released).length,
      };
    })
    .sort((a, b) => b.registered - a.registered);
}

export function occupancy(state) {
  return state.lodgingAreas.map((area) => {
    const residents = state.attendees.filter((p) => p.roomId === area.id);
    return {
      ...area,
      occupied: residents.length,
      residents,
      full: residents.length >= area.capacity,
    };
  });
}

export function unassigned(state, batchId) {
  return scopedAttendees(state, batchId).filter((p) => !p.roomId);
}

export function duplicateCandidates(state, batchId) {
  const people = scopedAttendees(state, batchId);
  const pairs = [];
  for (let i = 0; i < people.length; i += 1) {
    for (let j = i + 1; j < people.length; j += 1) {
      const a = people[i];
      const b = people[j];
      const sameName = a.name.trim().toLowerCase() === b.name.trim().toLowerCase();
      const sameTokens =
        a.name.split(" ")[0]?.toLowerCase() === b.name.split(" ")[0]?.toLowerCase() &&
        a.churchId === b.churchId &&
        a.name.length > 6;
      if (sameName || sameTokens) {
        pairs.push({ a, b, score: sameName ? 0.98 : 0.74 });
      }
    }
  }
  return pairs;
}

export function stageProgress(value, total) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}
