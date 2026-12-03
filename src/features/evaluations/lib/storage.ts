import { supabase } from "@/lib/supabase"
import { loadSkills, pullRemote, pushRemote, saveSkills } from "@/features/skills/lib/storage"
import type { Evaluation } from "@/types/evaluation"
import type { Skill, SkillLevel } from "@/types/skill"

const STORAGE_KEY = "skill-map:evaluations:v1"

/** Saved evaluations, newest first. Storage can be unavailable, so access is guarded. */
export function loadEvaluations(): Evaluation[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const list = raw ? (JSON.parse(raw) as Evaluation[]) : []
    return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  } catch {
    return []
  }
}

export function saveEvaluations(evaluations: Evaluation[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(evaluations))
  } catch {
    // Not persisted; the screen still works.
  }
}

const TABLE = "evaluations"

type Row = { id: string; status: Evaluation["status"]; levels: Evaluation["levels"]; created_at: string }

/** Writes evaluations to Supabase (insert or update by id). Failures are ignored: browser storage still has them. */
export async function pushEvaluations(evaluations: Evaluation[]) {
  if (!supabase || evaluations.length === 0) return
  const rows: Row[] = evaluations.map((e) => ({
    id: e.id,
    status: e.status,
    levels: e.levels,
    created_at: e.createdAt,
  }))
  await supabase.from(TABLE).upsert(rows)
}

/**
 * Brings Supabase and browser storage together and returns the result, newest first. Evaluations only
 * found in this browser (made before the table existed, or while offline) are uploaded; Supabase wins
 * when both have the same one. Falls back to browser storage when Supabase can't be read.
 */
export async function syncEvaluations(): Promise<Evaluation[]> {
  const local = loadEvaluations()
  if (!supabase) return local
  const { data, error } = await supabase.from(TABLE).select("id, status, levels, created_at")
  if (error || !data) return local

  const remote = (data as Row[]).map((r): Evaluation => ({
    id: r.id,
    status: r.status,
    levels: r.levels,
    createdAt: new Date(r.created_at).toISOString(),
  }))
  const known = new Set(remote.map((e) => e.id))
  const onlyLocal = local.filter((e) => !known.has(e.id))
  await pushEvaluations(onlyLocal)

  const merged = [...remote, ...onlyLocal].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  saveEvaluations(merged)
  return merged
}

/** The most recent official evaluation, which a new one starts from. */
export const latestFinal = (evaluations: Evaluation[]) => evaluations.find((e) => e.status === "final")

/** Makes an official evaluation the current state shown in the Skills Map and T-shape Map. */
export async function applyLevelsToCurrent(levels: Record<string, SkillLevel>, seed: Skill[]) {
  const next = loadSkills(seed).map((skill) => ({ ...skill, level: levels[skill.id] ?? skill.level }))
  saveSkills(next, seed)
  // Only mirror to Supabase when it could be read, as the Skills Map does.
  if (await pullRemote(seed)) await pushRemote(next, seed)
}

export const monthYear = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", year: "numeric" }).toUpperCase()
