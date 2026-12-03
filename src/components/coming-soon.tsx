export function ComingSoon({ title }: { title: string }) {
  return (
    <div className="flex min-h-80 flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-center">
      <p className="font-medium">{title}</p>
      <p className="text-muted-foreground text-sm">Coming soon.</p>
    </div>
  )
}
