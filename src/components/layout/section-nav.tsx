import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { sections } from "@/data/sections"
import type { SectionId } from "@/types/skill"

type SectionNavProps = {
  value: SectionId
  onChange: (value: SectionId) => void
}

export function SectionNav({ value, onChange }: SectionNavProps) {
  return (
    <nav aria-label="Sections" className="flex flex-col gap-2">
      {sections.map((section) => {
        const active = section.id === value
        return (
          <Button
            key={section.id}
            variant={active ? "secondary" : "ghost"}
            aria-current={active ? "page" : undefined}
            className="h-11 justify-between border px-4 data-[active=true]:border-primary"
            data-active={active}
            onClick={() => onChange(section.id)}
          >
            {section.label}
            {!section.available && (
              <Badge variant="outline" className="font-normal">
                Soon
              </Badge>
            )}
          </Button>
        )
      })}
    </nav>
  )
}
