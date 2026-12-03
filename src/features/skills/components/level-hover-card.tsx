"use client"

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { practiceLevels } from "@/data/practice-levels"
import type { SkillLevel } from "@/types/skill"

import { SkillLevelMeter } from "./skill-level-meter"

type LevelHoverCardProps = {
  level: SkillLevel
  children: React.ReactNode
}

/** Explains what a practice level means after hovering (or focusing) its trigger. */
export function LevelHoverCard({ level, children }: LevelHoverCardProps) {
  const info = practiceLevels[level]

  return (
    <HoverCard openDelay={0} closeDelay={100}>
      <HoverCardTrigger asChild>
        {/* Focusable so keyboard users can open the card too. */}
        <div tabIndex={0} className="focus-visible:ring-ring/50 cursor-help rounded-sm outline-none focus-visible:ring-2">
          {children}
        </div>
      </HoverCardTrigger>
      <HoverCardContent align="end" className="w-96 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs font-semibold tracking-wide uppercase">Practice level</p>
          <div className="flex items-center gap-2">
            <SkillLevelMeter level={level} size="sm" />
            <p className="text-sm font-semibold">{info.name}</p>
          </div>
        </div>
        <p className="text-sm">{info.description}</p>
      </HoverCardContent>
    </HoverCard>
  )
}
