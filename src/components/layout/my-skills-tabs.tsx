"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { PageHeader } from "@/components/layout/page-header"
import { mySkillsTabs } from "@/data/pages"
import { cn } from "@/lib/utils"

/** Header of My Skills: switches between the Skills Map and the T-shape Map. */
export function MySkillsTabs() {
  const pathname = usePathname()

  return (
    <PageHeader className="gap-6">
      <nav aria-label="My Skills" className="flex h-full items-stretch gap-1">
        {mySkillsTabs.map((tab) => {
          const active = tab.href === pathname
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "text-muted-foreground hover:text-foreground relative flex items-center px-3 text-sm font-medium transition-colors",
                "focus-visible:ring-ring/50 rounded-sm outline-none focus-visible:ring-2",
                active && "text-foreground after:bg-primary after:absolute after:inset-x-3 after:bottom-0 after:h-0.5"
              )}
            >
              {tab.label}
            </Link>
          )
        })}
      </nav>
    </PageHeader>
  )
}
