import { Label } from "@/components/ui/label"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { categorySchemes } from "@/data/categories"
import type { CategorySchemeId } from "@/types/skill"

type CategorySchemeToggleProps = {
  value: CategorySchemeId
  onChange: (value: CategorySchemeId) => void
}

export function CategorySchemeToggle({ value, onChange }: CategorySchemeToggleProps) {
  return (
    <div className="space-y-2">
      <Label id="category-scheme-label" className="text-muted-foreground text-xs font-normal">
        Group skills by
      </Label>
      <ToggleGroup
        type="single"
        variant="outline"
        value={value}
        // Radix emits "" when the active item is clicked again; keep the current scheme.
        onValueChange={(next) => next && onChange(next as CategorySchemeId)}
        aria-labelledby="category-scheme-label"
        className="w-full"
      >
        {Object.values(categorySchemes).map((scheme) => (
          <ToggleGroupItem key={scheme.id} value={scheme.id} className="flex-1">
            {scheme.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <p className="text-muted-foreground text-xs">
        {categorySchemes[value].categories.map((c) => c.label).join(" · ")}
      </p>
    </div>
  )
}
