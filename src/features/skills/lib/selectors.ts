import { archetypes } from "@/data/archetypes"
import { categorySchemes } from "@/data/categories"
import type { ArchetypeId, Category, CategorySchemeId, Skill, SkillLevel } from "@/types/skill"

export type ArchetypeFilter = ArchetypeId | "all"

/** A skill as shown in the list: its target and which archetypes ask for it. */
export type SkillEntry = {
  skill: Skill
  target: SkillLevel
  archetypes: ArchetypeId[]
}

/**
 * Skills for the current filter, in the archetype's own order.
 * For "all", skills follow archetype order (first appearance wins) and the target is the highest asked.
 */
export function skillEntries(skills: Skill[], filter: ArchetypeFilter): SkillEntry[] {
  const byId = new Map(skills.map((skill) => [skill.id, skill]))
  const entries = new Map<string, SkillEntry>()

  for (const archetype of archetypes) {
    if (filter !== "all" && archetype.id !== filter) continue
    for (const { skill: id, target } of archetype.requirements) {
      const skill = byId.get(id)
      if (!skill) continue
      const existing = entries.get(id)
      if (existing) {
        existing.archetypes.push(archetype.id)
        existing.target = Math.max(existing.target, target) as SkillLevel
      } else {
        entries.set(id, { skill, target, archetypes: [archetype.id] })
      }
    }
  }

  return [...entries.values()]
}

/** Groups entries by the scheme's categories, keeping its category order and dropping empty groups. */
export function groupByCategory(entries: SkillEntry[], scheme: CategorySchemeId) {
  return categorySchemes[scheme].categories
    .map((category) => ({
      category,
      entries: entries.filter((entry) => entry.skill.category[scheme] === category.id),
    }))
    .filter((group): group is { category: Category; entries: SkillEntry[] } => group.entries.length > 0)
}

/** One axis of the radar: an archetype or a category. */
export type RadarPoint = {
  key: string
  label: string
  average: number
  suggested: number
}

function average(values: number[]) {
  return values.length ? Number((values.reduce((sum, v) => sum + v, 0) / values.length).toFixed(1)) : 0
}

/** Average current and suggested (target) level per archetype (0–MAX_SKILL_LEVEL) — the data behind the radar. */
export function archetypeAverages(skills: Skill[]): RadarPoint[] {
  const levels = new Map(skills.map((skill) => [skill.id, skill.level]))

  return archetypes.map((archetype) => ({
    key: archetype.id,
    label: archetype.shortLabel,
    average: average(archetype.requirements.map(({ skill }) => levels.get(skill) ?? 0)),
    suggested: average(archetype.requirements.map(({ target }) => target)),
  }))
}

/** Average current and suggested level per category, within one archetype — the radar when an archetype is selected. */
export function categoryAverages(skills: Skill[], archetypeId: ArchetypeId, scheme: CategorySchemeId): RadarPoint[] {
  const entries = skillEntries(skills, archetypeId)

  return categorySchemes[scheme].categories.map((category) => {
    const inCategory = entries.filter((entry) => entry.skill.category[scheme] === category.id)
    return {
      key: category.id,
      label: category.label,
      average: average(inCategory.map((entry) => entry.skill.level)),
      suggested: average(inCategory.map((entry) => entry.target)),
    }
  })
}

export type SkillSort = "favorites-first" | "others-first" | "level-desc" | "level-asc" | "name-asc" | "name-desc"

export type SortCriterionId = "preference" | "alphabetical" | "proficiency"

/** Sort criteria in menu order, each with its two orders (the first is the default). */
export const sortCriteria: { id: SortCriterionId; label: string; options: { value: SkillSort; label: string }[] }[] = [
  {
    id: "preference",
    label: "Preference",
    options: [
      { value: "favorites-first", label: "Favorites first" },
      { value: "others-first", label: "Others first" },
    ],
  },
  {
    id: "alphabetical",
    label: "Alphabetical",
    options: [
      { value: "name-asc", label: "A to Z" },
      { value: "name-desc", label: "Z to A" },
    ],
  },
  {
    id: "proficiency",
    label: "Proficiency",
    options: [
      { value: "level-desc", label: "Most proficient first" },
      { value: "level-asc", label: "Least proficient first" },
    ],
  },
]

export function criterionOf(sort: SkillSort) {
  return sortCriteria.find((c) => c.options.some((o) => o.value === sort))!
}

const favoritesFirst = (a: SkillEntry, b: SkillEntry) => Number(b.skill.favorite) - Number(a.skill.favorite)

const sortComparators: Record<SkillSort, (a: SkillEntry, b: SkillEntry) => number> = {
  "favorites-first": favoritesFirst,
  "others-first": (a, b) => -favoritesFirst(a, b),
  // Within the same level, favorites come first.
  "level-desc": (a, b) => b.skill.level - a.skill.level || favoritesFirst(a, b),
  "level-asc": (a, b) => a.skill.level - b.skill.level || favoritesFirst(a, b),
  "name-asc": (a, b) => a.skill.name.localeCompare(b.skill.name),
  "name-desc": (a, b) => b.skill.name.localeCompare(a.skill.name),
}

/** Returns a sorted copy; ties keep the archetype's order (sort is stable). */
export function sortEntries(entries: SkillEntry[], sort: SkillSort) {
  return [...entries].sort(sortComparators[sort])
}
