"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { categorySchemes } from "@/data/categories"
import { practiceLevels } from "@/data/practice-levels"
import { skillDescriptions } from "@/data/skill-descriptions"
import { skills as seed } from "@/data/skills"
import { LevelOptions } from "@/features/skills/components/level-options"
import { SkillLevelMeter } from "@/features/skills/components/skill-level-meter"
import { cn } from "@/lib/utils"
import type { Evaluation, EvaluationStatus } from "@/types/evaluation"
import type { CategoryId, SkillLevel } from "@/types/skill"

import {
  applyLevelsToCurrent,
  latestFinal,
  loadEvaluations,
  pushEvaluations,
  saveEvaluations,
  syncEvaluations,
} from "../lib/storage"

const categories = categorySchemes.mine.categories

type Loaded = {
  /** The draft being continued; undefined for a new evaluation. */
  draft?: Evaluation
  /** Levels at the last official evaluation: what the edits are compared against. */
  baseline: Record<string, SkillLevel>
  levels: Record<string, SkillLevel>
}

/** Edit mode: pick a level for each skill, then keep it as a draft or save it officially. */
export function EvaluationEditor({ id }: { id: string }) {
  const router = useRouter()
  const [state, setState] = useState<Loaded | "missing" | null>(null)
  const [category, setCategory] = useState<CategoryId>(categories[0].id)
  const [selectedId, setSelectedId] = useState<string>(() => seed.find((s) => s.category.mine === categories[0].id)!.id)

  // Read storage after mount so the server render and first client render match.
  useEffect(() => {
    let cancelled = false
    syncEvaluations().then((all) => {
      if (cancelled) return
      const draft = id === "new" ? undefined : all.find((e) => e.id === id && e.status === "draft")
      if (id !== "new" && !draft) return setState("missing")
      // A new evaluation starts from the previous one; the very first starts with every skill as Novice.
      const baseline = latestFinal(all)?.levels ?? Object.fromEntries(seed.map((s) => [s.id, 1 as SkillLevel]))
      setState({ draft, baseline, levels: { ...baseline, ...draft?.levels } })
    })
    return () => {
      cancelled = true
    }
  }, [id])

  const inCategory = useMemo(() => seed.filter((s) => s.category.mine === category), [category])

  if (state === null) return null
  if (state === "missing") {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-8 md:px-8">
        <p className="text-muted-foreground text-sm">This draft no longer exists.</p>
        <Button variant="outline" asChild>
          <Link href="/evaluations">Back to evaluations</Link>
        </Button>
      </div>
    )
  }

  const { baseline, levels, draft } = state
  const levelOf = (skillId: string) => levels[skillId] ?? 0
  const setLevel = (skillId: string, level: SkillLevel) =>
    setState({ ...state, levels: { ...levels, [skillId]: level } })

  const selected = seed.find((s) => s.id === selectedId) ?? inCategory[0]
  const position = inCategory.findIndex((s) => s.id === selected.id)
  const categoryIndex = categories.findIndex((c) => c.id === category)
  const changeCategory = (next: CategoryId) => {
    setCategory(next)
    setSelectedId(seed.find((s) => s.category.mine === next)!.id)
  }

  const save = async (status: EvaluationStatus) => {
    const now = new Date().toISOString()
    const evaluation: Evaluation = {
      id: draft?.id ?? crypto.randomUUID(),
      // A draft keeps its date; an official evaluation is dated when it is saved.
      createdAt: status === "final" ? now : (draft?.createdAt ?? now),
      status,
      levels,
    }
    saveEvaluations([evaluation, ...loadEvaluations().filter((e) => e.id !== evaluation.id)])
    await pushEvaluations([evaluation])
    if (status === "final") await applyLevelsToCurrent(levels, seed)
    toast.success(status === "final" ? "Evaluation saved" : "Draft saved")
    router.push("/evaluations")
  }

  return (
    <div className="flex min-h-[calc(100dvh-3.5rem)] flex-col lg:flex-row">
      <div className="mx-auto grid min-w-0 max-w-page flex-1 gap-8 px-4 py-8 md:px-8 lg:grid-cols-[14rem_1fr]">
        <aside className="space-y-8 lg:sticky lg:top-22 lg:self-start">
          <nav aria-label="Categories" className="flex flex-col gap-2">
            {categories.map((c) => {
              const active = c.id === category
              return (
                <Button
                  key={c.id}
                  variant={active ? "secondary" : "ghost"}
                  aria-current={active ? "page" : undefined}
                  className="data-[active=true]:border-primary h-11 justify-start border px-4"
                  data-active={active}
                  onClick={() => changeCategory(c.id)}
                >
                  {c.label}
                </Button>
              )
            })}
          </nav>
          <div className="flex flex-col gap-2">
            <Button variant="outline" onClick={() => save("draft")}>
              Save draft
            </Button>
            <Button onClick={() => save("final")}>Save evaluation</Button>
          </div>
        </aside>

        <main className="min-w-0 space-y-4">
          <ul className="space-y-2">
            {inCategory.map((skill) => {
              const level = levelOf(skill.id)
              const diff = level - (baseline[skill.id] ?? skill.level)
              return (
                <li key={skill.id}>
                  <button
                    type="button"
                    aria-current={skill.id === selected.id || undefined}
                    onClick={() => setSelectedId(skill.id)}
                    className={cn(
                      "bg-card flex w-full cursor-pointer items-center gap-4 rounded-lg border px-4 py-3 text-left transition-colors outline-none",
                      "hover:border-foreground/20 focus-visible:ring-ring/50 focus-visible:ring-2",
                      skill.id === selected.id && "border-primary ring-primary ring-1 hover:border-primary",
                    )}
                  >
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{skill.name}</span>
                    {diff !== 0 && (
                      <span className="text-muted-foreground text-xs tabular-nums">{diff > 0 ? `+${diff}` : diff}</span>
                    )}
                    <SkillLevelMeter level={level as SkillLevel} />
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="flex justify-between pt-2">
            <Button
              variant="outline"
              disabled={categoryIndex === 0}
              onClick={() => changeCategory(categories[categoryIndex - 1].id)}
            >
              Back
            </Button>
            <Button
              variant="outline"
              disabled={categoryIndex === categories.length - 1}
              onClick={() => changeCategory(categories[categoryIndex + 1].id)}
            >
              Next
            </Button>
          </div>
        </main>
      </div>

      <aside
        aria-label={`${selected.name} details`}
        className="bg-background [--meter-surface:var(--background)] border-t lg:sticky lg:top-14 lg:h-[calc(100dvh-3.5rem)] lg:w-[480px] lg:shrink-0 lg:overflow-y-auto lg:border-t-0 lg:border-l"
      >
        <header className="flex h-14 items-center gap-2 border-b px-6">
          <h2 className="truncate text-base font-semibold">{selected.name}</h2>
          <div className="ml-auto flex shrink-0 gap-1">
            <Button
              variant="outline"
              size="icon"
              className="size-6"
              aria-label="Previous skill"
              disabled={position <= 0}
              onClick={() => setSelectedId(inCategory[position - 1].id)}
            >
              <ArrowLeft className="size-3.5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-6"
              aria-label="Next skill"
              disabled={position >= inCategory.length - 1}
              onClick={() => setSelectedId(inCategory[position + 1].id)}
            >
              <ArrowRight className="size-3.5" />
            </Button>
          </div>
        </header>

        <section className="border-b p-6">
          {skillDescriptions[selected.id] ? (
            <p className="text-sm leading-relaxed">{skillDescriptions[selected.id]}</p>
          ) : (
            <p className="text-muted-foreground text-sm">No description yet.</p>
          )}
        </section>

        <section className="space-y-3 p-6">
          <p className="text-xs font-semibold tracking-wide uppercase">
            Select level · {practiceLevels[levelOf(selected.id) as SkillLevel].name}
          </p>
          <SkillLevelMeter
            level={levelOf(selected.id) as SkillLevel}
            size="full"
            animated
            onSelect={(level) => setLevel(selected.id, level)}
          />
          <LevelOptions
            skillId={selected.id}
            value={levelOf(selected.id) as SkillLevel}
            onChange={(level) => setLevel(selected.id, level)}
            className="mt-4"
          />
        </section>
      </aside>
    </div>
  )
}
