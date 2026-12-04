"use client"

import { useEffect, useMemo, useState, type ReactNode } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Plus, Search, X } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { practiceLevels } from "@/data/practice-levels"
import { skills as seed } from "@/data/skills"
import { computeProfile, levelName } from "@/features/profile/lib/profile"
import { skillEntries } from "@/features/skills/lib/selectors"
import { useCurrentSkills } from "@/features/skills/lib/use-current-skills"
import { cn } from "@/lib/utils"
import type { Goal, GoalOkr, GoalSkill, GoalSkillType, GoalStatus } from "@/types/goal"
import { MAX_SKILL_LEVEL, type Skill, type SkillLevel } from "@/types/skill"

import { emptyGoal, saveGoal, syncGoals } from "../lib/storage"

const skillTypes: { value: GoalSkillType; label: string; hint: string }[] = [
  { value: "focus", label: "Focus", hint: "What will you do at the target level that you can't today?" },
  { value: "maintain", label: "Maintain", hint: "No formal target. Note what keeps it growing naturally." },
  { value: "opportunistic", label: "Opportunistic", hint: "Practise it when a project gives you the chance." },
]

const levels = Array.from({ length: MAX_SKILL_LEVEL + 1 }, (_, i) => i as SkillLevel)

/** Writing a goal as a guided conversation: each question is answered in an editable field. */
export function GoalEditor({ id }: { id: string }) {
  const router = useRouter()
  const current = useCurrentSkills()
  const [goal, setGoal] = useState<Goal | "missing" | null>(null)

  useEffect(() => {
    if (id === "new") return setGoal(emptyGoal())
    let cancelled = false
    syncGoals().then((all) => !cancelled && setGoal(all.find((g) => g.id === id) ?? "missing"))
    return () => {
      cancelled = true
    }
  }, [id])

  if (goal === null || current === null) return null
  if (goal === "missing") {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-8 md:px-8">
        <p className="text-muted-foreground text-sm">This goal no longer exists.</p>
        <Button asChild variant="outline">
          <Link href="/goals">Back to goals</Link>
        </Button>
      </div>
    )
  }

  const update = (patch: Partial<Goal>) => setGoal({ ...goal, ...patch })

  const save = async (status: GoalStatus) => {
    await saveGoal({ ...goal, status, updatedAt: new Date().toISOString() })
    toast.success(status === "draft" ? "Draft saved" : "Goal saved")
    router.push("/goals")
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-8 pb-28 md:px-8">
      <div className="space-y-12">
        <GoalSection goal={goal} current={current} update={update} />
        <SkillsSection goal={goal} current={current} update={update} />
        <OkrSection goal={goal} update={update} />
      </div>

      <footer className="bg-background/90 fixed inset-x-0 bottom-0 border-t backdrop-blur md:left-(--sidebar-width)">
        <div className="mx-auto flex max-w-3xl items-center justify-end gap-2 px-4 py-3 md:px-8">
          {goal.status === "draft" ? (
            <>
              <Button variant="outline" onClick={() => save("draft")}>
                Save draft
              </Button>
              <Button onClick={() => save("active")}>Set as active goal</Button>
            </>
          ) : (
            <Button onClick={() => save(goal.status)}>Save</Button>
          )}
        </div>
      </footer>
    </div>
  )
}

type SectionProps = { goal: Goal; current: Skill[]; update: (patch: Partial<Goal>) => void }

/* ---------- The goal ---------- */

function GoalSection({ goal, current, update }: SectionProps) {
  const nudges = useMemo(() => titleNudges(current), [current])
  return (
    <Section number={1} title="The goal">
      <Question
        prompt="What's the one thing you want to grow in this period?"
        hint="Keep it to one sentence. Pick from your skill map or write your own."
        nudges={nudges}
        onNudge={(title) => update({ title })}
      >
        <Composer
          value={goal.title}
          onChange={(title) => update({ title })}
          placeholder="e.g. Become a Practitioner in design strategy"
        />
      </Question>

      <Question prompt="When does it start and end?">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="month"
            className="w-44"
            value={goal.start}
            onChange={(e) => update({ start: e.target.value })}
            aria-label="Start"
          />
          <span className="text-muted-foreground text-sm">to</span>
          <Input
            type="month"
            className="w-44"
            value={goal.end}
            onChange={(e) => update({ end: e.target.value })}
            aria-label="End"
          />
        </div>
      </Question>

      <Question
        prompt="Why does it matter to you?"
        hint="Your role, where you want to be next, what the gap is costing you."
      >
        <Composer
          value={goal.why}
          onChange={(why) => update({ why })}
          placeholder="Strategy is part of the designer's role and my biggest gap…"
        />
      </Question>

      <Question prompt="How will you know you got there?" hint="Something you could check at the end of the period.">
        <Composer
          value={goal.doneWhen}
          onChange={(doneWhen) => update({ doneWhen })}
          placeholder="At the year-end evaluation, my focus skills are at Practitioner, with evidence…"
        />
      </Question>
    </Section>
  )
}

/** Goal ideas from the current skill map: the weakest area and the next step up in the strongest. */
function titleNudges(current: Skill[]) {
  const ranked = [...computeProfile(current).categories].sort((a, b) => a.average - b.average)
  const weakest = ranked[0]
  const strongest = ranked[ranked.length - 1]
  const next = (average: number) => levelName(Math.min(MAX_SKILL_LEVEL, Math.round(average) + 1))
  return [
    `Become a ${next(weakest.average)} in ${weakest.label}`,
    `Close my biggest gaps in ${weakest.label}`,
    `Grow to ${next(strongest.average)} in ${strongest.label}`,
  ]
}

/* ---------- Skills ---------- */

function SkillsSection({ goal, current, update }: SectionProps) {
  const [query, setQuery] = useState("")
  const byId = useMemo(() => new Map(current.map((s) => [s.id, s])), [current])
  const suggested = useMemo(() => new Map(skillEntries(current, "all").map((e) => [e.skill.id, e.target])), [current])
  const chosen = new Set(goal.skills.map((s) => s.skillId))

  // Biggest gaps between the current and the suggested level come first.
  const nudges = useMemo(
    () =>
      skillEntries(current, "all")
        .filter((e) => e.skill.level < e.target)
        .sort((a, b) => b.target - b.skill.level - (a.target - a.skill.level))
        .map((e) => e.skill),
    [current],
  )

  const results = query.trim()
    ? seed.filter((s) => !chosen.has(s.id) && s.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 8)
    : []

  const add = (skillId: string) => {
    const level = byId.get(skillId)?.level ?? 0
    const target = Math.max(suggested.get(skillId) ?? 0, Math.min(MAX_SKILL_LEVEL, level + 1)) as SkillLevel
    update({ skills: [...goal.skills, { skillId, type: "focus", target, doneWhen: "" }] })
    setQuery("")
  }
  const change = (skillId: string, patch: Partial<GoalSkill>) =>
    update({ skills: goal.skills.map((s) => (s.skillId === skillId ? { ...s, ...patch } : s)) })
  const remove = (skillId: string) => update({ skills: goal.skills.filter((s) => s.skillId !== skillId) })

  return (
    <Section number={2} title="Skills">
      <Question
        prompt="Which skills will get you there?"
        hint="Your biggest gaps against the suggested level are below. Focus skills get a target; the others are tracked through evidence."
        nudges={nudges
          .filter((s) => !chosen.has(s.id))
          .slice(0, 6)
          .map((s) => s.name)}
        onNudge={(name) => add(nudges.find((s) => s.name === name)!.id)}
      >
        <div className="relative">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a skill to add"
            className="pl-9"
          />
          {results.length > 0 && (
            <ul className="bg-popover absolute inset-x-0 top-full z-10 mt-1 overflow-hidden rounded-md border shadow-md">
              {results.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => add(s.id)}
                    className="hover:bg-accent flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm"
                  >
                    <Plus className="size-3.5" />
                    {s.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Question>

      {goal.skills.length > 0 && (
        <ul className="space-y-3 sm:pl-10">
          {goal.skills.map((goalSkill) => (
            <GoalSkillRow
              key={goalSkill.skillId}
              goalSkill={goalSkill}
              skill={byId.get(goalSkill.skillId)}
              onChange={(patch) => change(goalSkill.skillId, patch)}
              onRemove={() => remove(goalSkill.skillId)}
            />
          ))}
        </ul>
      )}
    </Section>
  )
}

function GoalSkillRow({
  goalSkill,
  skill,
  onChange,
  onRemove,
}: {
  goalSkill: GoalSkill
  skill?: Skill
  onChange: (patch: Partial<GoalSkill>) => void
  onRemove: () => void
}) {
  const type = skillTypes.find((t) => t.value === goalSkill.type)!
  return (
    <li className="bg-card space-y-3 rounded-xl border p-4">
      <div className="flex items-start gap-2">
        <p className="flex-1 font-medium">{skill?.name ?? goalSkill.skillId}</p>
        <Button variant="ghost" size="icon" className="size-7" aria-label={`Remove ${skill?.name}`} onClick={onRemove}>
          <X className="size-4" />
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={goalSkill.type}
          onValueChange={(value) => value && onChange({ type: value as GoalSkillType })}
        >
          {skillTypes.map((t) => (
            <ToggleGroupItem key={t.value} value={t.value} className="px-3">
              {t.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {goalSkill.type === "focus" && (
          <span className="text-muted-foreground flex items-center gap-2">
            {practiceLevels[skill?.level ?? 0].name} →
            <select
              aria-label="Target level"
              value={goalSkill.target}
              onChange={(e) => onChange({ target: Number(e.target.value) as SkillLevel })}
              className="border-input text-foreground dark:bg-input/30 h-8 rounded-md border bg-transparent px-2 text-sm"
            >
              {levels.map((level) => (
                <option key={level} value={level}>
                  {practiceLevels[level].name}
                </option>
              ))}
            </select>
          </span>
        )}
      </div>
      <Textarea
        value={goalSkill.doneWhen}
        onChange={(e) => onChange({ doneWhen: e.target.value })}
        placeholder={goalSkill.type === "focus" ? `Done when… ${type.hint}` : type.hint}
        className="min-h-12 resize-none"
      />
    </li>
  )
}

/* ---------- OKRs ---------- */

function OkrSection({ goal, update }: Omit<SectionProps, "current">) {
  const change = (quarter: GoalOkr["quarter"], patch: Partial<GoalOkr>) =>
    update({ okrs: goal.okrs.map((o) => (o.quarter === quarter ? { ...o, ...patch } : o)) })

  return (
    <Section number={3} title="OKRs">
      <Question
        prompt="What does each quarter contribute?"
        hint="Give each quarter one or two focus skills. Key results are concrete evidence, never “study X”."
      >
        <div className="space-y-4">
          {goal.okrs.map((okr) => (
            <div key={okr.quarter} className="bg-card space-y-3 rounded-xl border p-4">
              <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Q{okr.quarter}</p>
              <Composer
                value={okr.objective}
                onChange={(objective) => change(okr.quarter, { objective })}
                placeholder="Objective, e.g. Understand how my clients make money"
                className="shadow-none"
              />
              <ul className="space-y-2">
                {okr.keyResults.map((kr, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <span className="text-muted-foreground w-10 shrink-0 text-xs">KR {index + 1}</span>
                    <Input
                      value={kr}
                      placeholder="e.g. Map the business model of 2 clients and tie a design decision to a metric"
                      onChange={(e) =>
                        change(okr.quarter, {
                          keyResults: okr.keyResults.map((k, i) => (i === index ? e.target.value : k)),
                        })
                      }
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 shrink-0"
                      aria-label={`Remove KR ${index + 1}`}
                      disabled={okr.keyResults.length === 1}
                      onClick={() => change(okr.quarter, { keyResults: okr.keyResults.filter((_, i) => i !== index) })}
                    >
                      <X className="size-4" />
                    </Button>
                  </li>
                ))}
              </ul>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => change(okr.quarter, { keyResults: [...okr.keyResults, ""] })}
              >
                <Plus />
                Add key result
              </Button>
            </div>
          ))}
        </div>
      </Question>
    </Section>
  )
}

/* ---------- Building blocks ---------- */

function Section({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <section className="space-y-6">
      <h2 className="flex items-center gap-3 text-lg font-semibold">
        <span className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-full text-sm">
          {number}
        </span>
        {title}
      </h2>
      {children}
    </section>
  )
}

/** A question from the guide, with optional suggestions, and the answer field under it. */
function Question({
  prompt,
  hint,
  nudges,
  onNudge,
  children,
}: {
  prompt: string
  hint?: string
  nudges?: string[]
  onNudge?: (nudge: string) => void
  children: ReactNode
}) {
  return (
    <div className="space-y-3 sm:pl-10">
      <div className="bg-muted w-fit max-w-full space-y-1 rounded-2xl rounded-tl-sm px-4 py-3">
        <p className="text-sm font-medium">{prompt}</p>
        {hint && <p className="text-muted-foreground text-sm">{hint}</p>}
      </div>
      {nudges && nudges.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {nudges.map((nudge) => (
            <Badge key={nudge} asChild variant="outline" className="cursor-pointer font-normal">
              <button type="button" onClick={() => onNudge?.(nudge)} className="hover:bg-accent">
                {nudge}
              </button>
            </Badge>
          ))}
        </div>
      )}
      {children}
    </div>
  )
}

/** A chat-style answer box: grows with the text and is always editable. */
function Composer({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}) {
  return (
    <Textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={1}
      className={cn("bg-card min-h-12 resize-none rounded-2xl px-4 py-3 shadow-sm", className)}
    />
  )
}
