"use client"

import { useState } from "react"
import { ArrowLeft, ArrowRight, Pencil, Star, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { practiceLevels } from "@/data/practice-levels"
import { skillDescriptions } from "@/data/skill-descriptions"
import { skillLevelDescriptions } from "@/data/skill-level-descriptions"
import { cn } from "@/lib/utils"
import type { Skill, SkillLevel } from "@/types/skill"

import { LevelEditDialog } from "./level-edit-dialog"
import { SkillLevelMeter } from "./skill-level-meter"

type SkillDetailPanelProps = {
  skill: Skill
  /** Desired level for the active archetype filter; no marker when omitted. */
  target?: SkillLevel
  onToggleFavorite: (id: string) => void
  onChangeLevel: (id: string, level: SkillLevel) => void
  /** Move to the previous / next skill in the list; disabled when omitted. */
  onPrevious?: () => void
  onNext?: () => void
  onClose: () => void
  className?: string
}

/** Figma "panel": a 480px column split from the page, showing one skill's description and level. */
export function SkillDetailPanel({
  skill,
  target,
  onToggleFavorite,
  onChangeLevel,
  onPrevious,
  onNext,
  onClose,
  className,
}: SkillDetailPanelProps) {
  const description = skillDescriptions[skill.id]
  const [editing, setEditing] = useState(false)
  const shown = skill.level
  const level = practiceLevels[shown]
  // Some skills describe each level in their own words; those replace the generic attributes grid.
  const ownLevels = skillLevelDescriptions[skill.id]

  const save = (next: SkillLevel) => {
    if (next !== skill.level) onChangeLevel(skill.id, next)
    setEditing(false)
  }

  return (
    <aside
      aria-label={`${skill.name} details`}
      // Same surface as the page; the marker's halo follows it.
      className={cn(
        "bg-background [--meter-surface:var(--background)]",
        className
      )}
    >
      <header className="flex h-14 items-center gap-2 border-b px-6">
        <h2 className="truncate text-base font-semibold">{skill.name}</h2>
        <Button
          variant="ghost"
          size="icon"
          className="size-7 shrink-0"
          aria-pressed={skill.favorite}
          aria-label={skill.favorite ? `Unfavorite ${skill.name}` : `Favorite ${skill.name}`}
          onClick={() => onToggleFavorite(skill.id)}
        >
          <Star className={cn("size-4", skill.favorite && "fill-amber-400 text-amber-400")} />
        </Button>
        <div className="ml-auto flex shrink-0 gap-1">
          <Button
            variant="outline"
            size="icon"
            className="size-6"
            aria-label="Previous skill"
            disabled={!onPrevious}
            onClick={onPrevious}
          >
            <ArrowLeft className="size-3.5" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="size-6"
            aria-label="Next skill"
            disabled={!onNext}
            onClick={onNext}
          >
            <ArrowRight className="size-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="size-6" aria-label="Close panel" onClick={onClose}>
            <X className="size-3.5" />
          </Button>
        </div>
      </header>

      <section className="border-b p-6">
        {description ? (
          <p className="text-sm leading-relaxed">{description}</p>
        ) : (
          <p className="text-muted-foreground text-sm">No description yet.</p>
        )}
      </section>

      <section className="space-y-3 border-b p-6">
        <div className="flex h-6 items-center gap-2">
          <p className="text-xs font-semibold tracking-wide uppercase">{level.name}</p>
          <Button
            variant="ghost"
            size="icon"
            className="size-6"
            aria-label={`Edit level for ${skill.name}`}
            onClick={() => setEditing(true)}
          >
            <Pencil className="size-3.5" />
          </Button>
        </div>
        <SkillLevelMeter level={shown} target={target} size="full" />
        {ownLevels && (
          <p className={cn("pt-3 text-sm leading-relaxed whitespace-pre-line", !ownLevels[shown] && "text-muted-foreground")}>
            {ownLevels[shown] ?? "No description for this level yet."}
          </p>
        )}
      </section>

      {!ownLevels && level.attributes.length > 0 && (
        <dl className="grid grid-cols-2 px-6 pt-3">
          {level.attributes.map(({ label, value }, i) => (
            <div
              key={label}
              className={cn(
                "space-y-1 py-4",
                i % 2 === 0 ? "border-r pr-6" : "pl-6",
                i < level.attributes.length - 2 && "border-b"
              )}
            >
              <dt className="text-muted-foreground text-xs">{label}</dt>
              <dd className="text-sm font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <LevelEditDialog skill={skill} target={target} open={editing} onOpenChange={setEditing} onSave={save} />
    </aside>
  )
}
