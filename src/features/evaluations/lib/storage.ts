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
