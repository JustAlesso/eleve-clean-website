// Shared by the browser (demo) and the server (live).
import * as core from "./data/core";
import type { Repo } from "./data/repo";

export async function manageAvailabilityFor(repo: Repo, ref: string, token: string) {
  const v = await core.manageView(repo, ref, token);
  if (!v.ok || !v.canChange) return { ok: false, error: "This booking can't be changed online." };
  const { schedule } = await repo.getConfig();
  const days = (await core.adminAvailability(repo, v.minutes, new Date(), v.booking.id)).map((d) => ({
    ...d,
    // customers must still respect the lead time
    slots: d.slots.filter((s) => Date.parse(s.start) >= Date.now() + schedule.leadHours * 3600_000),
  }));
  return { ok: true, days };
}
