export type ArchetypeId =
  | "user-experience"
  | "design-strategist"
  | "interaction-designer"
  | "ux-researcher"
  | "visual-designer"
  | "front-end"

/** A way of grouping skills into categories. */
export type CategorySchemeId = "default" | "mine"

export type DefaultCategoryId = "leadership" | "core" | "craft" | "technical"
export type MyCategoryId = "craft" | "strategy" | "leadership"
export type CategoryId = DefaultCategoryId | MyCategoryId

/** Proficiency from 0 (none) to MAX_SKILL_LEVEL. */
export type SkillLevel = 0 | 1 | 2 | 3 | 4 | 5

export const MAX_SKILL_LEVEL = 5

export type Skill = {
  id: string
  name: string
  /** The skill's category in each scheme. */
  category: { default: DefaultCategoryId; mine: MyCategoryId }
  /** Current proficiency — shared across archetypes. */
  level: SkillLevel
  favorite: boolean
}

/** A skill an archetype expects, with the level it expects. */
export type SkillRequirement = {
  skill: string
  target: SkillLevel
}

export type Archetype = {
  id: ArchetypeId
  label: string
  /** Short label used on the radar axes. */
  shortLabel: string
  /** Ordered as the skills should be displayed. */
  requirements: SkillRequirement[]
}

export type Category = {
  id: CategoryId
  label: string
}

export type CategoryScheme = {
  id: CategorySchemeId
  label: string
  /** Display order of the categories. */
  categories: Category[]
}

export type SectionId = "skills" | "domains" | "language"
