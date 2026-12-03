import type { Metadata } from "next"

import { PageHeader } from "@/components/layout/page-header"
import { EvaluationEditor } from "@/features/evaluations"

export const metadata: Metadata = { title: "Evaluation" }

export default async function EvaluationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <>
      <PageHeader>
        <h1 className="text-base font-semibold">{id === "new" ? "New evaluation" : "Edit draft"}</h1>
      </PageHeader>
      <EvaluationEditor id={id} />
    </>
  )
}
