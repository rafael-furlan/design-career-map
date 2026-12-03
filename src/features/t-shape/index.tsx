"use client"

import { useEffect, useState } from "react"

import { archetypes } from "@/data/archetypes"
import { skills as initialSkills } from "@/data/skills"
import { skillEntries, type SkillEntry } from "@/features/skills/lib/selectors"
import { loadSkills, pullRemote } from "@/features/skills/lib/storage"
import { cn } from "@/lib/utils"
import { MAX_SKILL_LEVEL, type ArchetypeId } from "@/types/skill"

/** Base color of the shade scale (RGB of #2563eb). */
const SHADE_RGB = "37 99 235"

/** Fill opacity per skill level, 0 to 5. */
const LEVEL_OPACITY = [2, 10, 30, 50, 70, 90]

/** Base color at a given opacity (%). Archetype squares use it solid. */
function shade(opacity: number) {
  return `rgb(${SHADE_RGB} / ${opacity}%)`
}

/** The T's stem: a skill it shares with other archetypes is shown only in this column. */
const STEM: ArchetypeId = "user-experience"
const stemSkills = new Set(archetypes.find((a) => a.id === STEM)!.requirements.map((r) => r.skill))

/** Column order of the T-shape, left to right. */
const columnOrder: ArchetypeId[] = [
  "ux-researcher",
  "design-strategist",
  "user-experience",
  "interaction-designer",
  "visual-designer",
  "front-end",
]

export function TShapeView() {
  const [skills, setSkills] = useState(initialSkills)

  // Same saved levels as the Skills Map; read after mount to keep hydration stable.
  useEffect(() => {
    setSkills(loadSkills(initialSkills))
    pullRemote(initialSkills).then((remote) => {
      if (remote?.hasRows) setSkills(remote.skills)
    })
  }, [])

  const columns = columnOrder.map((id) => ({
    archetype: archetypes.find((a) => a.id === id)!,
    // Most proficient first; ties keep the archetype's own order (sort is stable).
    entries: skillEntries(skills, id)
      .filter((entry) => id === STEM || !stemSkills.has(entry.skill.id))
      .sort((a, b) => b.skill.level - a.skill.level),
  }))

  return (
    <div className="overflow-x-auto pb-4">
      <div className="mx-auto grid w-max grid-cols-[repeat(6,7rem)] items-start gap-2">
        {columns.map(({ archetype, entries }) => (
          <section key={archetype.id} aria-labelledby={`t-${archetype.id}`} className="flex flex-col gap-2">
            <div
              className="flex aspect-square flex-col justify-between rounded-md border border-blue-200 p-2 text-white"
              style={{ backgroundColor: shade(100) }}
            >
              <h2 id={`t-${archetype.id}`} className="text-xs font-semibold leading-tight">
                {archetype.label}
              </h2>
              <p className="text-[11px] text-white/75">{entries.length} skills</p>
            </div>
            <ul className="flex flex-col gap-2">
              {entries.map((entry) => (
                <SkillSquare key={entry.skill.id} entry={entry} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}

function SkillSquare({ entry }: { entry: SkillEntry }) {
  const { skill, target } = entry
  // From 70% fill up, white text reads better than the default foreground.
  const strong = skill.level >= 4

  return (
    <li
      className={cn(
        "flex aspect-square flex-col justify-between rounded-md border border-blue-200 p-2",
        strong && "text-white"
      )}
      style={{ backgroundColor: shade(LEVEL_OPACITY[skill.level]) }}
    >
      <p className="text-xs leading-tight">{skill.name}</p>
      {/* The fill shows the level visually; keep it available to screen readers. */}
      <span className="sr-only">
        Level {skill.level} of {MAX_SKILL_LEVEL}, suggested {target}
      </span>
    </li>
  )
}
