"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import type { Skill, SkillLevel } from "@/types/skill"

import { LevelOptions } from "./level-options"
import { SkillLevelMeter } from "./skill-level-meter"

type LevelEditDialogProps = {
  skill: Skill
  target?: SkillLevel
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (level: SkillLevel) => void
}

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

  return (
    <>
      <DialogTitle className="text-lg font-semibold">{skill.name}</DialogTitle>
      <DialogDescription className="sr-only">Choose your current level for this skill.</DialogDescription>

      <div className="bg-muted mt-3 flex h-24 items-center justify-center rounded-md [--meter-surface:var(--muted)]">
        <SkillLevelMeter level={draft} target={target} size="full" animated className="w-[368px]" />
      </div>

      <LevelOptions skillId={skill.id} value={draft} onChange={setDraft} className="mt-2" />

      <div className="mt-4 flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={() => onSave(draft)}>Save changes</Button>
      </div>
    </>
  )
}
