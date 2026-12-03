import { PageHeader } from "@/components/layout/page-header"
import { ProfileView } from "@/features/profile/components/profile-view"

export default function Home() {
  return (
    <>
      <PageHeader>
        <h1 className="text-base font-semibold">Home</h1>
      </PageHeader>
      <ProfileView />
    </>
  )
}
