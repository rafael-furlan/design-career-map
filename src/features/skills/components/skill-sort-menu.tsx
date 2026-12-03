"use client"

import { ArrowUpDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { criterionOf, sortCriteria, type SkillSort } from "../lib/selectors"

type SkillSortMenuProps = {
  value: SkillSort
  onChange: (value: SkillSort) => void
}

// Selected items show as a filled box instead of shadcn's radio dot.
const itemClass = "pl-2 data-[state=checked]:bg-accent data-[state=checked]:font-medium [&>span:first-child]:hidden"

export function SkillSortMenu({ value, onChange }: SkillSortMenuProps) {
  const criterion = criterionOf(value)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <ArrowUpDown />
          Sort
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuRadioGroup
          aria-label="Sort by"
          value={criterion.id}
          onValueChange={(id) => onChange(sortCriteria.find((c) => c.id === id)!.options[0].value)}
        >
          {sortCriteria.map((c) => (
            <DropdownMenuRadioItem
              key={c.id}
              value={c.id}
              className={itemClass}
              // Keep the menu open so the order can be picked next.
              onSelect={(e) => e.preventDefault()}
            >
              {c.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup
          aria-label="Order"
          value={value}
          onValueChange={(next) => onChange(next as SkillSort)}
        >
          {criterion.options.map((option) => (
            <DropdownMenuRadioItem key={option.value} value={option.value} className={itemClass}>
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
