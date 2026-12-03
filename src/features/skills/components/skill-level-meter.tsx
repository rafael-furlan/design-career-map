"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"
import { MAX_SKILL_LEVEL, type SkillLevel } from "@/types/skill"

/** Each level is drawn as this many ticks (25 in total). */
const TICKS_PER_LEVEL = 5

type SkillLevelMeterProps = {
  level: SkillLevel
  /** Desired level: a triangle marks the last tick of this level. Omit to show no marker. */
  target?: SkillLevel
  /** When set, each level's group of ticks becomes a button that picks a new level. */
  onSelect?: (level: SkillLevel) => void
  /** "full" stretches the ticks to fill the width (detail panel). */
  size?: "default" | "sm" | "full"
  /** Animate level changes: ticks change colour one after another until they reach the new level. */
  animated?: boolean
  className?: string
}

/** Delay between one tick changing colour and the next. */
const TICK_STAGGER_MS = 20

// Figma "progress bar": 6×32px ticks, 2px radius, 4px apart, no background.
const sizes = {
  default: {
    bar: "h-11 gap-1 p-1.5",
    group: "gap-1",
    tick: "w-1.5 rounded-xs",
  },
  sm: { bar: "h-3 gap-px", group: "gap-px", tick: "w-0.5 rounded-[0.5px]" },
  full: {
    bar: "h-8 w-full gap-1",
    group: "flex-1 gap-1",
    tick: "flex-1 rounded-xs",
  },
}

/**
 * Rounded 10×8px triangle centred under the tick. Its 2px halo matches the surface behind the bar:
 * the card (white) by default, or whatever a parent sets in --meter-surface.
 */
function TargetMarker() {
  const points = "8,3 12,9 4,9"
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 14"
      className="pointer-events-none absolute -bottom-2 left-1/2 h-3.5 w-4 -translate-x-1/2 overflow-visible"
    >
      <polygon
        points={points}
        strokeWidth={6}
        strokeLinejoin="round"
        className="fill-(--meter-surface,var(--card)) stroke-(--meter-surface,var(--card))"
      />
      <polygon points={points} strokeWidth={2} strokeLinejoin="round" className="fill-primary stroke-primary" />
    </svg>
  )
}

export function SkillLevelMeter({
  level,
  target,
  onSelect,
  size = "default",
  animated = false,
  className,
}: SkillLevelMeterProps) {
  const steps = Array.from({ length: MAX_SKILL_LEVEL }, (_, i) => (i + 1) as SkillLevel)
  const s = sizes[size]

  // Remember the level we're animating from (adjusted during render when the level changes).
  const [change, setChange] = useState({ level, from: level })
  if (animated && change.level !== level) setChange({ level, from: change.level })
  const fromTicks = change.from * TICKS_PER_LEVEL
  const toTicks = level * TICKS_PER_LEVEL

  /** Filling up runs left to right from the old level; emptying runs right to left. */
  const delayFor = (tick: number) => {
    if (!animated) return undefined
    if (tick >= fromTicks && tick < toTicks) return (tick - fromTicks) * TICK_STAGGER_MS
    if (tick >= toTicks && tick < fromTicks) return (fromTicks - 1 - tick) * TICK_STAGGER_MS
    return 0
  }

  const ticks = (step: SkillLevel) =>
    Array.from({ length: TICKS_PER_LEVEL }, (_, i) => (
      <span
        key={i}
        style={animated ? { transitionDelay: `${delayFor((step - 1) * TICKS_PER_LEVEL + i)}ms` } : undefined}
        className={cn(
          "relative h-full",
          s.tick,
          step <= level ? "bg-primary" : "bg-gray-200 dark:bg-gray-700",
          animated && "transition-colors duration-150 ease-out motion-reduce:transition-none"
        )}
      >
        {step === target && i === TICKS_PER_LEVEL - 1 && <TargetMarker />}
      </span>
    ))

  if (onSelect) {
    return (
      <div role="group" aria-label="Choose a level" className={cn("flex", s.bar, className)}>
        {steps.map((step) => (
          <button
            key={step}
            type="button"
            aria-label={`Level ${step}`}
            aria-pressed={step === level}
            // Clicking the current level again steps down, so level 0 is reachable.
            onClick={() => onSelect(step === level ? ((step - 1) as SkillLevel) : step)}
            className={cn(
              "focus-visible:ring-ring/50 flex h-full cursor-pointer rounded-xs outline-none hover:opacity-70 focus-visible:ring-2",
              s.group
            )}
          >
            {ticks(step)}
          </button>
        ))}
      </div>
    )
  }

  return (
    <div
      role="meter"
      aria-valuemin={0}
      aria-valuemax={MAX_SKILL_LEVEL}
      aria-valuenow={level}
      aria-label={
        target ? `Level ${level} of ${MAX_SKILL_LEVEL}, target ${target}` : `Level ${level} of ${MAX_SKILL_LEVEL}`
      }
      className={cn("flex", s.bar, className)}
    >
      {steps.map((step) => (
        <span key={step} className={cn("flex h-full", s.group)}>
          {ticks(step)}
        </span>
      ))}
    </div>
  )
}
