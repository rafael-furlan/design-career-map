import type { SkillLevel } from "@/types/skill"

/** A draft is still being written; the active goal is the one being worked on (one at a time); done goals are history. */
export type GoalStatus = "draft" | "active" | "done"

/** Focus skills have a formal target; the others are tracked through evidence only. */
export type GoalSkillType = "focus" | "maintain" | "opportunistic"

export type GoalSkill = {
  skillId: string
  type: GoalSkillType
  /** Level to reach by the end of the goal. */
  target: SkillLevel
  /** Observable behaviour that shows the target was reached. */
  doneWhen: string
}

/** One quarter's slice of the goal: an objective and the evidence that shows it was met. */
export type GoalOkr = {
  quarter: 1 | 2 | 3 | 4
  objective: string
  keyResults: string[]
}

export type Goal = {
  id: string
  status: GoalStatus
  createdAt: string
  /** ISO date of the last save; the newer copy wins when browser and Supabase disagree. */
  updatedAt: string
  title: string
  /** Months as YYYY-MM. */
  start: string
  end: string
  why: string
  /** How you will know you got there. */
  doneWhen: string
  skills: GoalSkill[]
  okrs: GoalOkr[]
}
