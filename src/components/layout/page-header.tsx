import { SidebarTrigger } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

/** The 3.5rem bar at the top of every page: holds the menu button on small screens, then the page's title or tabs. */
export function PageHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <header
      className={cn(
        "bg-background/80 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40 flex h-14 shrink-0 items-center gap-3 border-b px-4 backdrop-blur md:px-8",
        className
      )}
    >
      <SidebarTrigger className="-ml-2 md:hidden" />
      {children}
    </header>
  )
}
