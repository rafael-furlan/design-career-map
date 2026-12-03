import { supabase } from "@/lib/supabase"
import type { Skill } from "@/types/skill"

const STORAGE_KEY = "skill-map:skill-overrides:v1"

/** What the user changed for a skill, on top of the seed data. */
type SkillOverride = Pick<Skill, "level" | "favorite">
type SkillOverrides = Record<string, SkillOverride>

// Storage can be unavailable (private mode, blocked site data), so every access is guarded.

/** Applies saved overrides to the seed skills. Returns the seed unchanged if nothing is saved. */
export function loadSkills(seed: Skill[]): Skill[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return seed
    const overrides = JSON.parse(raw) as SkillOverrides
    return seed.map((skill) => (overrides[skill.id] ? { ...skill, ...overrides[skill.id] } : skill))
  } catch {
    return seed
  }
}

/** The skills that differ from the seed, with only what changed. */
function diffOverrides(skills: Skill[], seed: Skill[]): SkillOverrides {
  const seedById = new Map(seed.map((skill) => [skill.id, skill]))
  const overrides: SkillOverrides = {}
  for (const skill of skills) {
    const original = seedById.get(skill.id)
    if (original && (original.level !== skill.level || original.favorite !== skill.favorite)) {
      overrides[skill.id] = { level: skill.level, favorite: skill.favorite }
    }
  }
  return overrides
}

/** Saves only the skills that differ from the seed. */
export function saveSkills(skills: Skill[], seed: Skill[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(diffOverrides(skills, seed)))
  } catch {
    // Not persisted; the in-memory state still works.
  }
}

const TABLE = "skill_overrides"

/**
 * Reads the overrides saved in Supabase. Returns null when Supabase is off or unreachable,
 * so callers never overwrite remote data they could not read.
 */
export async function pullRemote(seed: Skill[]): Promise<{ skills: Skill[]; hasRows: boolean } | null> {
  if (!supabase) return null
  const { data, error } = await supabase.from(TABLE).select("skill_id, level, favorite")
  if (error || !data) return null
  const overrides: SkillOverrides = {}
  for (const row of data) overrides[row.skill_id] = { level: row.level, favorite: row.favorite }
  const skills = seed.map((skill) => (overrides[skill.id] ? { ...skill, ...overrides[skill.id] } : skill))
  return { skills, hasRows: data.length > 0 }
}

/** Mirrors the current overrides to Supabase: upserts the changed skills, removes the reverted ones. */
export async function pushRemote(skills: Skill[], seed: Skill[]) {
  if (!supabase) return
  const overrides = diffOverrides(skills, seed)
  const rows = Object.entries(overrides).map(([skill_id, value]) => ({ skill_id, ...value }))
  if (rows.length) await supabase.from(TABLE).upsert(rows)
  const keep = rows.map((row) => row.skill_id)
  const stale = supabase.from(TABLE).delete()
  await (keep.length ? stale.not("skill_id", "in", `(${keep.join(",")})`) : stale.neq("skill_id", ""))
}
