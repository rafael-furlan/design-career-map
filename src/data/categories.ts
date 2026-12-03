import type { CategoryScheme, CategorySchemeId } from "@/types/skill"

export const categorySchemes: Record<CategorySchemeId, CategoryScheme> = {
  default: {
    id: "default",
    label: "Default",
    categories: [
      { id: "leadership", label: "Leadership" },
      { id: "core", label: "Core" },
      { id: "craft", label: "Craft" },
      { id: "technical", label: "Technical" },
    ],
  },
  mine: {
    id: "mine",
    label: "Mine",
    categories: [
      { id: "craft", label: "Craft" },
      { id: "strategy", label: "Strategy" },
      { id: "leadership", label: "Leadership" },
    ],
  },
}
