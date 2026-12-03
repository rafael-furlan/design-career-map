import type { Metadata } from "next"

import { TShapeView } from "@/features/t-shape"

export const metadata: Metadata = { title: "T-shape Map" }

export default function TShapePage() {
  return (
    <div className="mx-auto max-w-page px-4 py-8 md:px-8">
      <TShapeView />
    </div>
  )
}
