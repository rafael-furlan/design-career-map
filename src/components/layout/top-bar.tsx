"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { pages } from "@/data/pages"
import { cn } from "@/lib/utils"

export function TopBar() {
  const pathname = usePathname()

  return (
    <header className="bg-background/80 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40 border-b backdrop-blur">
      <div className="mx-auto flex h-14 max-w-page items-center gap-6 px-4 md:px-8">
        <Link
          href="/"
          aria-label="Home"
          aria-current={pathname === "/" ? "page" : undefined}
          className="focus-visible:ring-ring/50 rounded-full outline-none focus-visible:ring-2"
        >
          {/* Placeholder until there is a signed-in user. */}
          <Avatar className="size-8 transition-opacity hover:opacity-80">
            <AvatarFallback className="text-xs font-medium">RF</AvatarFallback>
          </Avatar>
        </Link>
        <nav aria-label="Pages" className="flex h-full items-stretch gap-1">
          {pages.map((page) => {
            const active = page.href === pathname
            return (
              <Link
                key={page.href}
                href={page.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "text-muted-foreground hover:text-foreground relative flex items-center px-3 text-sm font-medium transition-colors",
                  "focus-visible:ring-ring/50 rounded-sm outline-none focus-visible:ring-2",
                  active && "text-foreground after:bg-primary after:absolute after:inset-x-3 after:bottom-0 after:h-0.5"
                )}
              >
                {page.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
