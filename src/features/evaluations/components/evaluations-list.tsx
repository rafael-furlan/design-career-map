"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Pencil, Plus } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { skills } from "@/data/skills"
import { loadEvaluations, monthYear, syncEvaluations } from "../lib/storage"
import type { Evaluation } from "@/types/evaluation"

const average = (levels: Evaluation["levels"]) => {
  const values: number[] = skills.map((s) => levels[s.id] ?? s.level)
  return values.reduce((sum, v) => sum + v, 0) / values.length
}

/** How many skills moved up or down compared with the evaluation before it. */
function changesSince(levels: Evaluation["levels"], previous?: Evaluation["levels"]) {
  if (!previous) return null
  let up = 0
  let down = 0
  for (const s of skills) {
    const diff = (levels[s.id] ?? s.level) - (previous[s.id] ?? s.level)
    if (diff > 0) up++
    if (diff < 0) down++
  }
  return { up, down }
}

/** Changelog of evaluations, newest first. */
export function EvaluationsList() {
  const [evaluations, setEvaluations] = useState<Evaluation[] | null>(null)

  // Show what this browser has right away, then replace it with the merged list from Supabase.
  useEffect(() => {
    setEvaluations(loadEvaluations())
    let cancelled = false
    syncEvaluations().then((all) => !cancelled && setEvaluations(all))
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold">My evaluations</h2>
        <Button asChild>
          <Link href="/evaluations/new">
            <Plus />
            New
          </Link>
        </Button>
      </div>

      {evaluations?.length === 0 && (
        <p className="text-muted-foreground rounded-lg border border-dashed p-8 text-center text-sm">
          No evaluations yet. A new one starts from your current skill levels.
        </p>
      )}

      <ul className="space-y-3">
        {evaluations?.map((evaluation, i) => {
          const previous = evaluations.slice(i + 1).find((e) => e.status === "final")
          const changes = evaluation.status === "final" ? changesSince(evaluation.levels, previous?.levels) : null
          return (
            <li key={evaluation.id} className="bg-card flex items-start justify-between gap-4 rounded-lg border p-5">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold">{monthYear(evaluation.createdAt)}</h2>
                  {evaluation.status === "draft" && <Badge variant="secondary">Draft</Badge>}
                </div>
                <p className="text-muted-foreground text-sm">
                  Average level {average(evaluation.levels).toFixed(1)}
                  {changes && ` · ${changes.up} up, ${changes.down} down`}
                  {evaluation.status === "final" && !previous && " · First evaluation"}
                </p>
              </div>
              {evaluation.status === "draft" && (
                <Button variant="outline" size="icon" asChild>
                  <Link
                    href={`/evaluations/${evaluation.id}`}
                    aria-label={`Edit draft from ${monthYear(evaluation.createdAt)}`}
                  >
                    <Pencil />
                  </Link>
                </Button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
