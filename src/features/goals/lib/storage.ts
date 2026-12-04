import { supabase } from "@/lib/supabase"
import type { Goal } from "@/types/goal"

const STORAGE_KEY = "skill-map:goals:v1"
const TABLE = "goals"

const newestFirst = (a: Goal, b: Goal) => b.updatedAt.localeCompare(a.updatedAt)

/** A blank goal for the coming year, with one empty objective per quarter. */
export function emptyGoal(): Goal {
  const now = new Date()
  const year = now.getMonth() >= 9 ? now.getFullYear() + 1 : now.getFullYear()
  const iso = now.toISOString()
  return {
    id: crypto.randomUUID(),
    status: "draft",
    createdAt: iso,
    updatedAt: iso,
    title: "",
    start: `${year}-01`,
    end: `${year}-12`,
    why: "",
    doneWhen: "",
    skills: [],
    okrs: ([1, 2, 3, 4] as const).map((quarter) => ({ quarter, objective: "", keyResults: [""] })),
  }
}

/** Goals saved in this browser, newest first. Storage can be unavailable, so access is guarded. */
export function loadGoals(): Goal[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Goal[]).sort(newestFirst) : []
  } catch {
    return []
  }
}

function saveGoals(goals: Goal[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(goals))
  } catch {
    // Not persisted; the screen still works.
  }
}

async function pushGoals(goals: Goal[]) {
  if (!supabase || goals.length === 0) return
  await supabase
    .from(TABLE)
    .upsert(goals.map((goal) => ({ id: goal.id, status: goal.status, data: goal, updated_at: goal.updatedAt })))
}

/** Saves one goal to this browser and to Supabase. Activating a goal moves the previously active one to history. */
export async function saveGoal(goal: Goal) {
  const others = loadGoals().filter((g) => g.id !== goal.id)
  const retired =
    goal.status === "active"
      ? others
          .filter((g) => g.status === "active")
          .map((g): Goal => ({ ...g, status: "done", updatedAt: goal.updatedAt }))
      : []
  const retiredIds = new Set(retired.map((g) => g.id))
  saveGoals([goal, ...retired, ...others.filter((g) => !retiredIds.has(g.id))].sort(newestFirst))
  await pushGoals([goal, ...retired])
}

/** Removes a goal from this browser and from Supabase. */
export async function deleteGoal(id: string) {
  saveGoals(loadGoals().filter((g) => g.id !== id))
  if (supabase) await supabase.from(TABLE).delete().eq("id", id)
}

/**
 * Brings Supabase and browser storage together, newest first. For a goal in both, the most recently
 * saved copy wins; copies newer here (or only here) are uploaded. Falls back to this browser when
 * Supabase can't be read.
 */
export async function syncGoals(): Promise<Goal[]> {
  const local = loadGoals()
  if (!supabase) return local
  const { data, error } = await supabase.from(TABLE).select("data")
  if (error || !data) return local

  const merged = new Map((data as { data: Goal }[]).map((row) => [row.data.id, row.data]))
  const toPush = local.filter((goal) => {
    const remote = merged.get(goal.id)
    return !remote || goal.updatedAt > remote.updatedAt
  })
  for (const goal of toPush) merged.set(goal.id, goal)
  await pushGoals(toPush)

  const all = [...merged.values()].sort(newestFirst)
  saveGoals(all)
  return all
}

export const monthLabel = (month: string) =>
  month ? new Date(`${month}-01T00:00:00`).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : ""
