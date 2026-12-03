"use client"

import { Star } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { archetypes } from "@/data/archetypes"
import { cn } from "@/lib/utils"

import type { SkillEntry } from "../lib/selectors"
import { LevelHoverCard } from "./level-hover-card"
import { SkillHoverCard } from "./skill-hover-card"
import { SkillLevelMeter } from "./skill-level-meter"

type SkillRowProps = {
  entry: SkillEntry
  showArchetypes: boolean
  onToggleFavorite: (id: string) => void
  /** Whether this skill is open in the detail panel. */
  selected: boolean
  onSelect: (id: string) => void
}

/** Clicks on the row's own controls (the star) shouldn't open the panel. */
const isControl = (target: EventTarget) =>
  target instanceof Element && target.closest("button, a, [role=group]") !== null

export function SkillRow({
  entry,
  showArchetypes,
  onToggleFavorite,
  selected,
  onSelect,
}: SkillRowProps) {
  const { skill, target } = entry

  return (
    <li
      tabIndex={0}
      aria-current={selected || undefined}
      className={cn(
        "group bg-card flex cursor-pointer items-center gap-4 rounded-lg border px-4 py-3 transition-colors outline-none",
        "hover:border-foreground/20 focus-visible:ring-ring/50 focus-visible:ring-2",
        selected && "border-primary ring-primary ring-1 hover:border-primary"
      )}
      onClick={(e) => {
        if (!isControl(e.target)) onSelect(skill.id)
      }}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault()
          onSelect(skill.id)
        }
      }}
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">
          <SkillHoverCard skill={skill}>{skill.name}</SkillHoverCard>
        </p>
        {showArchetypes && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {entry.archetypes.map((id) => (
              <Badge key={id} variant="secondary" className="font-normal">
                {archetypes.find((a) => a.id === id)?.label}
              </Badge>
            ))}
          </div>
        )}
      </div>
      <LevelHoverCard level={skill.level}>
        <SkillLevelMeter level={skill.level} target={target} />
      </LevelHoverCard>
      <Button
        variant="ghost"
        size="icon"
        aria-pressed={skill.favorite}
        aria-label={skill.favorite ? `Unfavorite ${skill.name}` : `Favorite ${skill.name}`}
        onClick={() => onToggleFavorite(skill.id)}
      >
        <Star className={cn("size-4", skill.favorite && "fill-amber-400 text-amber-400")} />
      </Button>
    </li>
  )
}
