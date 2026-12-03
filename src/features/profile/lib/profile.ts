import { archetypes } from "@/data/archetypes"
import { categorySchemes } from "@/data/categories"
import { practiceLevels } from "@/data/practice-levels"
import { skillEntries } from "@/features/skills/lib/selectors"
import { MAX_SKILL_LEVEL, type MyCategoryId, type Skill, type SkillLevel } from "@/types/skill"

/** A skill with the level suggested for it (the highest any archetype asks for). */
export type SkillGap = { skill: Skill; target: SkillLevel }

export type CategorySummary = {
  id: MyCategoryId
  label: string
  skills: number
  /** Average current level, 0–5. */
  average: number
  /** Skills under their suggested level, furthest first. */
  below: SkillGap[]
  /** Skills at or over their suggested level. Skills no archetype asks for have no suggestion and are in neither list. */
  atOrAbove: SkillGap[]
}

export type Profile = {
  average: number
  /** How many skills sit at each level. */
  levelCounts: Record<SkillLevel, number>
  archetypes: { id: string; label: string; average: number }[]
  categories: CategorySummary[]
}

const mean = (values: number[]) =>
  values.length ? Number((values.reduce((sum, v) => sum + v, 0) / values.length).toFixed(1)) : 0

/** The consolidated facts about the current skills. Everything the summary says is computed from this. */
export function computeProfile(skills: Skill[]): Profile {
  const levelCounts = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as Record<SkillLevel, number>
  for (const skill of skills) levelCounts[skill.level]++

  const levels = new Map(skills.map((s) => [s.id, s.level]))
  const gaps = skillEntries(skills, "all").map(({ skill, target }): SkillGap => ({ skill, target }))

  return {
    average: mean(skills.map((s) => s.level)),
    levelCounts,
    archetypes: archetypes.map((a) => ({
      id: a.id,
      label: a.shortLabel,
      average: mean(a.requirements.map(({ skill }) => levels.get(skill) ?? 0)),
    })),
    categories: categorySchemes.mine.categories.map((category) => {
      const inCategory = skills.filter((s) => s.category.mine === category.id)
      const categoryGaps = gaps.filter((g) => g.skill.category.mine === category.id)
      return {
        id: category.id as MyCategoryId,
        label: category.label,
        skills: inCategory.length,
        average: mean(inCategory.map((s) => s.level)),
        below: categoryGaps
          .filter((g) => g.skill.level < g.target)
          .sort((a, b) => b.target - b.skill.level - (a.target - a.skill.level)),
        atOrAbove: categoryGaps.filter((g) => g.skill.level >= g.target),
      }
    }),
  }
}

/** The level an average falls on, by name (e.g. 2.6 → "Practitioner"). */
export const levelName = (average: number) =>
  practiceLevels[Math.min(MAX_SKILL_LEVEL, Math.round(average)) as SkillLevel].name

export type ProfileSummary = {
  overview: string
  categories: Record<MyCategoryId, string>
}

const tone = (average: number) =>
  average >= 4 ? "very strong" : average >= 3 ? "solid" : average >= 2 ? "growing" : "just starting"

/**
 * The written summary, from the rules below. It is recomputed from the current skills, so it always
 * describes where you are now (the last evaluation), not what changed.
 */
export function describeProfile(profile: Profile): ProfileSummary {
  const byStrength = [...profile.archetypes].sort((a, b) => b.average - a.average)
  const first = byStrength[0]
  const last = byStrength[byStrength.length - 1]

  const ranked = [...profile.categories].sort((a, b) => b.average - a.average)
  const strongest = ranked[0]
  const weakest = ranked[ranked.length - 1]
  const balanced = strongest.average - weakest.average < 0.5

  const focus = balanced
    ? `You are balanced across ${profile.categories.map((c) => c.label).join(", ")}.`
    : `You are strongest in ${strongest.label} and have the most room to grow in ${weakest.label}.`
  const shape = `You are ${levelName(first.average)} in ${first.label} and ${levelName(last.average)} in ${last.label}.`

  const categories = Object.fromEntries(
    profile.categories.map((c) => [
      c.id,
      `${tone(c.average)[0].toUpperCase()}${tone(c.average).slice(1)}: ${levelName(c.average)} on average.`,
    ]),
  ) as Record<MyCategoryId, string>

  return { overview: `${focus} ${shape}`, categories }
}
