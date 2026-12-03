"use client"

import { useEffect, useState } from "react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { CategoryId, CategorySchemeId } from "@/types/skill"

import type { SkillEntry } from "../lib/selectors"
import { groupByCategory, sortEntries, type SkillSort } from "../lib/selectors"
import { SkillRow } from "./skill-row"
import { SkillSortMenu } from "./skill-sort-menu"

type SkillsListProps = {
  entries: SkillEntry[]
  scheme: CategorySchemeId
  showArchetypes: boolean
  onToggleFavorite: (id: string) => void
  selectedId: string | null
  onSelect: (id: string) => void
  /** Ids of the skills in the open tab, in display order — what the panel's arrows step through. */
  onOrderChange: (ids: string[]) => void
}

export function SkillsList({
  entries,
  scheme,
  showArchetypes,
  onToggleFavorite,
  selectedId,
  onSelect,
  onOrderChange,
}: SkillsListProps) {
  const [sort, setSort] = useState<SkillSort>("favorites-first")
  const [selected, setSelected] = useState<CategoryId | null>(null)
  const groups = groupByCategory(sortEntries(entries, sort), scheme)

  // The chosen tab can disappear when the archetype or grouping changes; fall back to the first one.
  const active = groups.some((g) => g.category.id === selected) ? selected! : groups[0]?.category.id
  const order = (groups.find((g) => g.category.id === active)?.entries ?? []).map((e) => e.skill.id).join(" ")

  useEffect(() => {
    onOrderChange(order ? order.split(" ") : [])
  }, [order, onOrderChange])

  if (groups.length === 0) {
    return <p className="text-muted-foreground text-sm">No skills for this archetype yet.</p>
  }

  return (
    <Tabs value={active} onValueChange={(value) => setSelected(value as CategoryId)} className="gap-4">
      <div className="flex items-center justify-between gap-4">
        <TabsList variant="line">
          {groups.map(({ category, entries }) => (
            <TabsTrigger key={category.id} value={category.id}>
              {category.label}
              <span className="text-muted-foreground text-xs font-normal">{entries.length}</span>
            </TabsTrigger>
          ))}
        </TabsList>
        <SkillSortMenu value={sort} onChange={setSort} />
      </div>
      {groups.map(({ category, entries }) => (
        <TabsContent key={category.id} value={category.id}>
          <ul className="space-y-2">
            {entries.map((entry) => (
              <SkillRow
                key={entry.skill.id}
                entry={entry}
                showArchetypes={showArchetypes}
                onToggleFavorite={onToggleFavorite}
                selected={entry.skill.id === selectedId}
                onSelect={onSelect}
              />
            ))}
          </ul>
        </TabsContent>
      ))}
    </Tabs>
  )
}
