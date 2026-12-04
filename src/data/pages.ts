import { ClipboardList, Home, Layers, Target, type LucideIcon } from "lucide-react"

/** Top-level pages shown in the sidebar. */
export const pages: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "Home", icon: Home },
  { href: "/my-skills", label: "My Skills", icon: Layers },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/evaluations", label: "Evaluations", icon: ClipboardList },
]

/** Tabs inside My Skills. */
export const mySkillsTabs = [
  { href: "/my-skills/skills-map", label: "Skills Map" },
  { href: "/my-skills/t-shape", label: "T-shape Map" },
] as const
