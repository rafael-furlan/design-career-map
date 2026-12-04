import type { Metadata } from "next"

import { PageHeader } from "@/components/layout/page-header"
import { GoalsList } from "@/features/goals"

export const metadata: Metadata = { title: "Goals" }

export default function Goals() {
  return (
    <>
      <PageHeader>
        <h1 className="text-base font-semibold">Goals</h1>
      </PageHeader>
      <div className="mx-auto w-full max-w-page px-4 py-8 md:px-8">
        <GoalsList />
      </div>
    </>
  )
}
