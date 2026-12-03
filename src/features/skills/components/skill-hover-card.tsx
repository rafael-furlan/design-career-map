"use client"

import { useRef, useState } from "react"
import { Star } from "lucide-react"

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { skillDescriptions } from "@/data/skill-descriptions"
import type { Skill } from "@/types/skill"

type SkillHoverCardProps = {
  skill: Skill
  children: React.ReactNode
}

/** Gap between the popover and the skill card's edges. */
const INSET = 4

type Placement = { side: "top" | "bottom"; sideOffset: number; alignOffset: number }

/** Space kept between the popover and the bottom of the screen. */
const VIEWPORT_MARGIN = 8

/**
 * Shows the skill's name and description when hovering (or focusing) its name.
 * The popover opens over the skill card, 4px in from its top-left corner. Only when that
 * would push it past the bottom of the screen does it sit 4px in from the card's
 * bottom-left corner instead, growing upwards.
 */
export function SkillHoverCard({ skill, children }: SkillHoverCardProps) {
  const triggerRef = useRef<HTMLSpanElement>(null)
  const [placement, setPlacement] = useState<Placement>({ side: "bottom", sideOffset: 0, alignOffset: 0 })
  const description = skillDescriptions[skill.id]
  if (!description) return children

  // Radix positions the popover from the trigger (the name), so turn the card's corners into offsets from it.
  const place = (popoverHeight?: number) => {
    const trigger = triggerRef.current
    const card = trigger?.closest("li")
    if (!trigger || !card) return
    const t = trigger.getBoundingClientRect()
    const c = card.getBoundingClientRect()
    const alignOffset = c.left + INSET - t.left
    const overflowsBottom =
      popoverHeight !== undefined && c.top + INSET + popoverHeight > window.innerHeight - VIEWPORT_MARGIN
    const next: Placement = overflowsBottom
      ? { side: "top", sideOffset: t.top - (c.bottom - INSET), alignOffset }
      : { side: "bottom", sideOffset: c.top + INSET - t.bottom, alignOffset }
    setPlacement((prev) =>
      prev.side === next.side && prev.sideOffset === next.sideOffset && prev.alignOffset === next.alignOffset
        ? prev
        : next
    )
  }

  return (
    <HoverCard openDelay={0} closeDelay={100} onOpenChange={(open) => open && place()}>
      <HoverCardTrigger asChild>
        {/* Focusable so keyboard users can open the card too. */}
        <span
          ref={triggerRef}
          tabIndex={0}
          className="focus-visible:ring-ring/50 cursor-help rounded-sm underline decoration-dotted decoration-muted-foreground/50 underline-offset-4 outline-none focus-visible:ring-2"
        >
          {children}
        </span>
      </HoverCardTrigger>
      <HoverCardContent
        // Once rendered, its height tells whether it fits below the card's top edge.
        ref={(node: HTMLDivElement | null) => {
          if (node) place(node.offsetHeight)
        }}
        align="start"
        side={placement.side}
        sideOffset={placement.sideOffset}
        alignOffset={placement.alignOffset}
        avoidCollisions={false}
        className="w-96 space-y-2"
      >
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium">{skill.name}</p>
          {skill.favorite && <Star aria-label="Favorite" className="size-3.5 fill-amber-400 text-amber-400" />}
        </div>
        <p className="text-sm leading-relaxed">{description}</p>
      </HoverCardContent>
    </HoverCard>
  )
}
