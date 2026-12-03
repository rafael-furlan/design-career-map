import { MySkillsTabs } from "@/components/layout/my-skills-tabs"

export default function MySkillsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MySkillsTabs />
      {children}
    </>
  )
}
