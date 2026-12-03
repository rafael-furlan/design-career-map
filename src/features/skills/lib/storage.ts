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

/** Saves only the skills that differ from the seed. */
export function saveSkills(skills: Skill[], seed: Skill[]) {
  const seedById = new Map(seed.map((skill) => [skill.id, skill]))
  const overrides: SkillOverrides = {}
  for (const skill of skills) {
    const original = seedById.get(skill.id)
    if (original && (original.level !== skill.level || original.favorite !== skill.favorite)) {
      overrides[skill.id] = { level: skill.level, favorite: skill.favorite }
    }
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides))
  } catch {
    // Not persisted; the in-memory state still works.
  }
}
