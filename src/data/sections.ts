import type { SectionId } from "@/types/skill"

export const sections: { id: SectionId; label: string; available: boolean }[] = [
  { id: "skills", label: "Skills", available: true },
  { id: "domains", label: "Domains", available: false },
  { id: "language", label: "Language", available: false },
]
