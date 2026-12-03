import { Button } from "@/components/ui/button"
import { archetypes } from "@/data/archetypes"

import type { ArchetypeFilter as Filter } from "../lib/selectors"

type ArchetypeFilterProps = {
  value: Filter
  onChange: (value: Filter) => void
}

const options: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  ...archetypes.map(({ id, label }) => ({ id, label })),
]

export function ArchetypeFilter({ value, onChange }: ArchetypeFilterProps) {
  return (
    <div role="group" aria-label="Filter by archetype" className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = option.id === value
        return (
          <Button
            key={option.id}
            size="sm"
            variant={active ? "default" : "outline"}
            aria-pressed={active}
            className="rounded-full"
            onClick={() => onChange(option.id)}
          >
            {option.label}
          </Button>
        )
      })}
    </div>
  )
}
