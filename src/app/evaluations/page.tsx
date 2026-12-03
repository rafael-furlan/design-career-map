import type { Metadata } from "next"

import { PageHeader } from "@/components/layout/page-header"
import { EvaluationsList } from "@/features/evaluations"

export const metadata: Metadata = { title: "Evaluations" }

export default function Evaluations() {
  return (
    <>
      <PageHeader>
        <h1 className="text-base font-semibold">Evaluations</h1>
      </PageHeader>
      <div className="mx-auto w-full max-w-page px-4 py-8 md:px-8">
        <EvaluationsList />
      </div>
    </>
  )
}
