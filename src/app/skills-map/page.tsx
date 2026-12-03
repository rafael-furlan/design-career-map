import type { Metadata } from "next"

import { SkillMapPage } from "@/components/skill-map-page"

export const metadata: Metadata = { title: "Skills Map" }

export default function SkillsMap() {
  return <SkillMapPage />
}
