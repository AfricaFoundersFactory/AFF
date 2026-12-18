/**
 * Momentum — qualitative-only weekly rhythm indicator (R02/R03 mission
 * doctrine). NEVER a /100 score, never a leaderboard, never a punitive
 * streak. Internal action counting may use simple heuristics, but only the
 * resulting qualitative level and a plain "N actions this week" count are
 * ever shown to the founder — see components/ui/StatusPill.tsx (MomentumPill)
 * for the UI-facing contract this feeds.
 *
 * Actions counted (all real, existing engine events — nothing fabricated):
 *  - recent activity entries (Readiness updates, Lab/assessment answers,
 *    Roadmap edits, etc. — see lib/demo/recent-activity for the shape)
 *  - roadmap tasks completed this week
 */
import type { MomentumLevel } from "@/components/ui/StatusPill";
import type { Activity } from "@/types/activity";
import type { Task } from "@/types/roadmap";

export type Momentum = {
  level: MomentumLevel;
  actionsThisWeekCount: number;
};

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function isWithinLastWeek(iso: string, nowIso: string): boolean {
  const diffMs = new Date(nowIso).getTime() - new Date(iso).getTime();
  return diffMs >= 0 && diffMs <= WEEK_MS;
}

export function computeMomentum(
  recentActivity: Activity[],
  allTasks: Task[],
  nowIso: string,
): Momentum {
  const activityCount = recentActivity.filter((a) => isWithinLastWeek(a.occurredAt, nowIso)).length;
  const completedTaskCount = allTasks.filter(
    (task) => task.status === "done" && task.completedAt && isWithinLastWeek(task.completedAt, nowIso),
  ).length;

  const actionsThisWeekCount = activityCount + completedTaskCount;

  let level: MomentumLevel;
  if (actionsThisWeekCount === 0) level = "paused";
  else if (actionsThisWeekCount <= 2) level = "starting";
  else if (actionsThisWeekCount <= 5) level = "steady";
  else level = "strong";

  return { level, actionsThisWeekCount };
}
