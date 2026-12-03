"use client"

import { useEffect, useState } from "react"

import { skills as seed } from "@/data/skills"
import type { Skill } from "@/types/skill"

import { loadSkills, pullRemote } from "./storage"

/** The current skills (the last evaluation): this browser's copy first, then Supabase's once it answers. Null until mounted. */
export function useCurrentSkills() {
  const [skills, setSkills] = useState<Skill[] | null>(null)

  useEffect(() => {
    setSkills(loadSkills(seed))
    pullRemote(seed).then((remote) => {
      if (remote?.hasRows) setSkills(remote.skills)
    })
  }, [])

  return skills
}
