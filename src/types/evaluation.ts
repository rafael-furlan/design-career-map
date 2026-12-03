import type { SkillLevel } from "@/types/skill"

/** A drafted evaluation is still being edited; a final one is part of the changelog. */
export type EvaluationStatus = "draft" | "final"

export type Evaluation = {
  id: string
  /** ISO date. For a final evaluation, the day it was saved officially. */
  createdAt: string
  status: EvaluationStatus
  /** Level of every skill at the time of the evaluation, by skill id. */
  levels: Record<string, SkillLevel>
}
