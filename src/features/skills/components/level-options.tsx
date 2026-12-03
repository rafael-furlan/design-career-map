"use client"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { practiceLevels } from "@/data/practice-levels"
import { skillLevelDescriptions } from "@/data/skill-level-descriptions"
import { cn } from "@/lib/utils"
import { MAX_SKILL_LEVEL, type SkillLevel } from "@/types/skill"

const levels = Array.from({ length: MAX_SKILL_LEVEL }, (_, i) => (i + 1) as SkillLevel)

type LevelOptionsProps = {
  skillId: string
  value: SkillLevel
  onChange: (level: SkillLevel) => void
  className?: string
}

/** One connected card per level, picked with a radio button. Shared by the level dialog and the evaluation editor. */
export function LevelOptions({ skillId, value, onChange, className }: LevelOptionsProps) {
  const ownLevels = skillLevelDescriptions[skillId]

  return (
    <RadioGroup
      value={String(value)}
      onValueChange={(next) => onChange(Number(next) as SkillLevel)}
      aria-label="Level"
      className={cn("gap-0 divide-y rounded-md border", className)}
    >
      {levels.map((level) => {
        const id = `level-${skillId}-${level}`
        const selected = level === value
        return (
          <label
            key={level}
            htmlFor={id}
            className="grid cursor-pointer grid-cols-[auto_1fr] items-center gap-x-2 gap-y-1 px-3 py-2.5"
          >
            <RadioGroupItem id={id} value={String(level)} />
            <span className="text-sm font-medium">{practiceLevels[level].name}</span>
            <span
              className={cn(
                "col-start-2 text-xs leading-normal whitespace-pre-line",
                selected ? "text-foreground" : "text-muted-foreground"
              )}
            >
              {ownLevels?.[level] ?? practiceLevels[level].description}
            </span>
          </label>
        )
      })}
    </RadioGroup>
  )
}
