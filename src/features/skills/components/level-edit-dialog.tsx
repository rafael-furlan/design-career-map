"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { practiceLevels } from "@/data/practice-levels"
import { skillLevelDescriptions } from "@/data/skill-level-descriptions"
import { cn } from "@/lib/utils"
import { MAX_SKILL_LEVEL, type Skill, type SkillLevel } from "@/types/skill"

import { SkillLevelMeter } from "./skill-level-meter"

type LevelEditDialogProps = {
  skill: Skill
  target?: SkillLevel
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (level: SkillLevel) => void
}

const levels = Array.from({ length: MAX_SKILL_LEVEL }, (_, i) => (i + 1) as SkillLevel)

/**
 * Figma "Dialog": 600px wide, 16px padding. The bar has a fixed width; each level row keeps a
 * fixed title column and a description column whose height follows its text.
 */
export function LevelEditDialog({ skill, target, open, onOpenChange, onSave }: LevelEditDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto p-4 sm:max-w-[600px]"
      >
        {/* Remounted on each open so the draft starts from the saved level. */}
        {open && <LevelEditForm skill={skill} target={target} onCancel={() => onOpenChange(false)} onSave={onSave} />}
      </DialogContent>
    </Dialog>
  )
}

function LevelEditForm({
  skill,
  target,
  onCancel,
  onSave,
}: Omit<LevelEditDialogProps, "open" | "onOpenChange"> & { onCancel: () => void }) {
  const [draft, setDraft] = useState<SkillLevel>(skill.level)
  const ownLevels = skillLevelDescriptions[skill.id]

  return (
    <>
      <DialogTitle className="text-lg font-semibold">{skill.name}</DialogTitle>
      <DialogDescription className="sr-only">Choose your current level for this skill.</DialogDescription>

      <div className="bg-muted mt-3 flex h-24 items-center justify-center rounded-md [--meter-surface:var(--muted)]">
        <SkillLevelMeter level={draft} target={target} size="full" animated className="w-[368px]" />
      </div>

      <RadioGroup
        value={String(draft)}
        onValueChange={(value) => setDraft(Number(value) as SkillLevel)}
        aria-label="Level"
        className="mt-2 gap-0 divide-y rounded-md border"
      >
        {levels.map((level) => {
          const id = `level-${skill.id}-${level}`
          const selected = level === draft
          return (
            <label key={level} htmlFor={id} className="flex cursor-pointer items-start gap-2 px-3 py-2.5">
              <RadioGroupItem id={id} value={String(level)} className="mt-0.5" />
              <span className="w-[136px] shrink-0 text-sm font-medium">{practiceLevels[level].name}</span>
              <span
                className={cn(
                  "ml-1 min-w-0 flex-1 text-xs leading-normal whitespace-pre-line",
                  selected ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {ownLevels?.[level] ?? practiceLevels[level].description}
              </span>
            </label>
          )
        })}
      </RadioGroup>

      <div className="mt-4 flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={() => onSave(draft)}>Save changes</Button>
      </div>
    </>
  )
}
