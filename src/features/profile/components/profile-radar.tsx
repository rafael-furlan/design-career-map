"use client"

import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart } from "recharts"

import { ChartContainer, ChartLegend, ChartLegendContent, type ChartConfig } from "@/components/ui/chart"
import { archetypeAverages } from "@/features/skills/lib/selectors"
import { MAX_SKILL_LEVEL, type Skill } from "@/types/skill"

const chartConfig = {
  average: { label: "Current level", color: "var(--primary)" },
  suggested: { label: "Suggested level", color: "var(--suggested)" },
} satisfies ChartConfig

/** The Skills Map radar without its card, switch or tooltip: current level over the suggested one. */
export function ProfileRadar({ skills }: { skills: Skill[] }) {
  const data = archetypeAverages(skills)

  return (
    <ChartContainer config={chartConfig} className="mx-auto aspect-square w-full max-w-72">
      <RadarChart data={data} outerRadius="62%" margin={{ top: 8, right: 36, bottom: 8, left: 36 }}>
        <PolarGrid gridType="circle" />
        <PolarRadiusAxis domain={[0, MAX_SKILL_LEVEL]} tickCount={MAX_SKILL_LEVEL + 1} tick={false} axisLine={false} />
        <PolarAngleAxis dataKey="label" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
        <Radar
          dataKey="suggested"
          fill="var(--color-suggested)"
          fillOpacity={0.15}
          stroke="var(--color-suggested)"
          strokeWidth={1}
          isAnimationActive={false}
          dot={{ r: 3, fillOpacity: 1 }}
        />
        {/* Above the suggested shape (default zIndex 100). */}
        <Radar
          dataKey="average"
          zIndex={101}
          fill="var(--color-average)"
          fillOpacity={0.25}
          stroke="var(--color-average)"
          strokeWidth={2}
          isAnimationActive={false}
          dot={{ r: 3, fillOpacity: 1 }}
        />
        <ChartLegend content={<ChartLegendContent />} />
      </RadarChart>
    </ChartContainer>
  )
}
