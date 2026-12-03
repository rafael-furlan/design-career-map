"use client"

import { useState } from "react"
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart } from "recharts"

import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { archetypes } from "@/data/archetypes"
import { MAX_SKILL_LEVEL, type CategorySchemeId, type Skill } from "@/types/skill"

import { archetypeAverages, categoryAverages, type ArchetypeFilter } from "../lib/selectors"

const chartConfig = {
  average: { label: "Current level", color: "var(--primary)" },
  suggested: { label: "Suggested level", color: "var(--suggested)" },
} satisfies ChartConfig

type ArchetypeRadarProps = {
  skills: Skill[]
  active: ArchetypeFilter
  scheme: CategorySchemeId
}

export function ArchetypeRadar({ skills, active, scheme }: ArchetypeRadarProps) {
  const [showSuggested, setShowSuggested] = useState(false)
  const byCategory = active !== "all"
  const data = byCategory ? categoryAverages(skills, active, scheme) : archetypeAverages(skills)
  const description = byCategory
    ? `${archetypes.find((a) => a.id === active)?.label} — average level per category (0–5)`
    : "Average level per archetype (0–5)"

  return (
    <Card>
      <CardHeader>
        <CardTitle>Skill map</CardTitle>
        <CardDescription>{description}</CardDescription>
        <CardAction className="flex items-center gap-2">
          <Switch id="show-suggested" checked={showSuggested} onCheckedChange={setShowSuggested} />
          <Label htmlFor="show-suggested" className="text-muted-foreground text-xs font-normal">
            Suggested
          </Label>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-80">
          <RadarChart data={data} outerRadius="65%" margin={{ top: 8, right: 32, bottom: 8, left: 32 }}>
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <PolarGrid gridType="circle" />
            <PolarRadiusAxis domain={[0, MAX_SKILL_LEVEL]} tickCount={MAX_SKILL_LEVEL + 1} tick={false} axisLine={false} />
            <PolarAngleAxis
              dataKey="label"
              tick={({ payload, x, y, textAnchor }) => {
                const isActive = data[payload.index]?.key === active
                return (
                  <text
                    x={x}
                    y={y}
                    textAnchor={textAnchor}
                    dominantBaseline="central"
                    className={isActive ? "fill-foreground font-semibold" : "fill-muted-foreground"}
                    fontSize={12}
                  >
                    {payload.value}
                  </text>
                )
              }}
            />
            {showSuggested && (
              <Radar
                dataKey="suggested"
                fill="var(--color-suggested)"
                fillOpacity={0.15}
                stroke="var(--color-suggested)"
                strokeWidth={2}
                isAnimationActive={false}
                dot={{ r: 3, fillOpacity: 1 }}
              />
            )}
            {/* Above the suggested shape (default zIndex 100), even when that one is toggled on later. */}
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
            {showSuggested && <ChartLegend content={<ChartLegendContent />} />}
          </RadarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
