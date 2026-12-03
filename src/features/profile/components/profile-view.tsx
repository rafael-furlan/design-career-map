"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { SkillLevelMeter } from "@/features/skills/components/skill-level-meter"
import { useCurrentSkills } from "@/features/skills/lib/use-current-skills"

import { computeProfile, describeProfile, type CategorySummary } from "../lib/profile"
import { ProfileRadar } from "./profile-radar"

const TOP_SKILLS = 3

/** Home: a written profile of the current skills, then one card per category. */
export function ProfileView() {
  const skills = useCurrentSkills()
  if (!skills) return null

  const profile = computeProfile(skills)
  const summary = describeProfile(profile)

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8 md:px-8">
      <Card>
        <CardContent className="grid items-center gap-6 md:grid-cols-[18rem_1fr]">
          <ProfileRadar skills={skills} />
          <p className="text-xl font-semibold">{summary.overview}</p>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-3">
        {profile.categories.map((category) => (
          <CategoryCard key={category.id} category={category} text={summary.categories[category.id]} />
        ))}
      </div>
    </div>
  )
}

function CategoryCard({ category, text }: { category: CategorySummary; text: string }) {
  const top = [...category.atOrAbove].sort((a, b) => b.skill.level - a.skill.level).slice(0, TOP_SKILLS)

  return (
    <Card>
      <CardHeader>
        <CardTitle>{category.label}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <p className="text-muted-foreground text-sm leading-relaxed">{text}</p>
        <SuggestedBar below={category.below.length} atOrAbove={category.atOrAbove.length} />
        {top.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-medium">Top skills</h3>
            <ul className="space-y-3">
              {top.map(({ skill, target }) => (
                <li key={skill.id} className="space-y-1.5 text-sm">
                  <span>{skill.name}</span>
                  <SkillLevelMeter level={skill.level} target={target} size="full" className="mb-3 h-2" />
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

/** Below vs at-or-above suggested, as two bars sized by count; hover shows the number. */
function SuggestedBar({ below, atOrAbove }: { below: number; atOrAbove: number }) {
  const parts = [
    { label: "Below suggested", count: below, color: "bg-orange-500" },
    { label: "At or above suggested", count: atOrAbove, color: "bg-blue-500" },
  ].filter((part) => part.count > 0)

  if (parts.length === 0) return null
  return (
    <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">
      {parts.map((part) => (
        <Tooltip key={part.label}>
          <TooltipTrigger asChild>
            <span className={`${part.color} h-full cursor-default`} style={{ flexGrow: part.count }} />
          </TooltipTrigger>
          <TooltipContent>
            {part.count} {part.label.toLowerCase()}
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  )
}
