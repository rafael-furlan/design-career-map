import type { Metadata } from "next"

import { PageHeader } from "@/components/layout/page-header"
import { GoalEditor } from "@/features/goals"

export const metadata: Metadata = { title: "Goal" }

export default async function GoalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <>
      <PageHeader>
        <h1 className="text-base font-semibold">{id === "new" ? "New goal" : "Goal"}</h1>
      </PageHeader>
      <GoalEditor id={id} />
    </>
  )
}
