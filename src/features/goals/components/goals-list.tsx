"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { skills } from "@/data/skills"
import type { Goal } from "@/types/goal"

import { deleteGoal, loadGoals, monthLabel, syncGoals } from "../lib/storage"

const skillName = new Map(skills.map((s) => [s.id, s.name]))
const period = (goal: Goal) => [monthLabel(goal.start), monthLabel(goal.end)].filter(Boolean).join(" – ")

/** The active goal first and highlighted, then drafts, then past goals as history. */
export function GoalsList() {
  const [goals, setGoals] = useState<Goal[] | null>(null)

  useEffect(() => {
    setGoals(loadGoals())
    let cancelled = false
    syncGoals().then((all) => !cancelled && setGoals(all))
    return () => {
      cancelled = true
    }
  }, [])

  if (!goals) return null
  const remove = (id: string) => setGoals(goals.filter((g) => g.id !== id))
  const active = goals.find((g) => g.status === "active")
  const drafts = goals.filter((g) => g.status === "draft")
  const history = goals.filter((g) => g.status === "done")

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold">My goals</h2>
        <Button asChild>
          <Link href="/goals/new">
            <Plus />
            New goal
          </Link>
        </Button>
      </div>

      {goals.length === 0 && (
        <p className="text-muted-foreground rounded-lg border border-dashed p-8 text-center text-sm">
          No goals yet. Start with the one thing you want to grow in this year.
        </p>
      )}

      {active && <ActiveGoal goal={active} onDeleted={remove} />}

      {drafts.length > 0 && <GoalGroup title="Drafts" goals={drafts} onDeleted={remove} />}
      {history.length > 0 && <GoalGroup title="Past goals" goals={history} onDeleted={remove} />}
    </div>
  )
}

type CardProps = { goal: Goal; onDeleted: (id: string) => void }

/** Each card opens the goal when clicked anywhere; the ⋯ menu sits above that link. */
function ActiveGoal({ goal, onDeleted }: CardProps) {
  const focus = goal.skills.filter((s) => s.type === "focus")
  return (
    <Card className="border-primary hover:bg-accent/40 ring-primary has-[a:focus-visible]:ring-ring/50 relative ring-1 transition-colors has-[a:focus-visible]:ring-2">
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          <Badge>Active</Badge>
          <span className="text-muted-foreground text-sm">{period(goal)}</span>
          <GoalMenu goal={goal} onDeleted={onDeleted} className="-my-2 ml-auto" />
        </div>
        <Link
          href={`/goals/${goal.id}`}
          className="block text-xl font-semibold outline-none after:absolute after:inset-0"
        >
          {goal.title || "Untitled goal"}
        </Link>
        {goal.why && <p className="text-muted-foreground line-clamp-2 text-sm">{goal.why}</p>}
        {focus.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {focus.map((s) => (
              <Badge key={s.skillId} variant="secondary">
                {skillName.get(s.skillId) ?? s.skillId}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function GoalGroup({ title, goals, onDeleted }: { title: string; goals: Goal[]; onDeleted: (id: string) => void }) {
  return (
    <section className="space-y-3">
      <h3 className="text-muted-foreground text-sm font-medium">{title}</h3>
      <ul className="space-y-2">
        {goals.map((goal) => (
          <li
            key={goal.id}
            className="bg-card hover:border-foreground/20 has-[a:focus-visible]:ring-ring/50 relative flex items-center gap-4 rounded-lg border py-2 pr-2 pl-4 transition-colors has-[a:focus-visible]:ring-2"
          >
            <Link
              href={`/goals/${goal.id}`}
              className="min-w-0 flex-1 truncate text-sm font-medium outline-none after:absolute after:inset-0"
            >
              {goal.title || "Untitled goal"}
            </Link>
            <span className="text-muted-foreground shrink-0 text-xs">{period(goal)}</span>
            <GoalMenu goal={goal} onDeleted={onDeleted} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function GoalMenu({ goal, onDeleted, className }: CardProps & { className?: string }) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const name = goal.title || "Untitled goal"

  const confirmDelete = async () => {
    await deleteGoal(goal.id)
    setConfirming(false)
    onDeleted(goal.id)
    toast.success("Goal deleted")
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className={`relative z-10 size-8 ${className ?? ""}`}
            aria-label={`Actions for ${name}`}
          >
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => router.push(`/goals/${goal.id}`)}>
            <Pencil />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onSelect={() => setConfirming(true)}>
            <Trash2 />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this goal?</DialogTitle>
            <DialogDescription>
              “{name}” and its skills and OKRs will be removed for good. This can’t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
