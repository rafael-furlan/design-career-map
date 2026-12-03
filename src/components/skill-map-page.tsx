"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"

import { SectionNav } from "@/components/layout/section-nav"
import { ThemeToggle } from "@/components/theme/theme-toggle"
import { skills as initialSkills } from "@/data/skills"
import { DomainsView } from "@/features/domains"
import { LanguageView } from "@/features/language"
import {
  ArchetypeFilter,
  ArchetypeRadar,
  CategorySchemeToggle,
  SkillDetailPanel,
  SkillsList,
  skillEntries,
  type ArchetypeFilterValue,
} from "@/features/skills"
import { loadSkills, pullRemote, pushRemote, saveSkills } from "@/features/skills/lib/storage"
import type { CategorySchemeId, SectionId, SkillLevel } from "@/types/skill"

export function SkillMapPage() {
  const [section, setSection] = useState<SectionId>("skills")
  const [archetype, setArchetype] = useState<ArchetypeFilterValue>("all")
  const [scheme, setScheme] = useState<CategorySchemeId>("mine")
  // Saved in this browser right away and mirrored to Supabase.
  const [skills, setSkills] = useState(initialSkills)
  const [loaded, setLoaded] = useState(false)
  // True once Supabase has been read, so we never push over data we could not see.
  const [remoteReady, setRemoteReady] = useState(false)
  // Skill open in the right-hand panel, and the visible order its arrows step through.
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [order, setOrder] = useState<string[]>([])

  // Read storage after mount so the server render and first client render match.
  useEffect(() => {
    setSkills(loadSkills(initialSkills))
    setLoaded(true)
    // Supabase wins when it has data; if it is empty, the push below uploads what this browser has.
    pullRemote(initialSkills).then((remote) => {
      if (!remote) return
      if (remote.hasRows) setSkills(remote.skills)
      setRemoteReady(true)
    })
  }, [])

  useEffect(() => {
    if (loaded) saveSkills(skills, initialSkills)
  }, [skills, loaded])

  useEffect(() => {
    if (!remoteReady) return
    const timer = setTimeout(() => void pushRemote(skills, initialSkills), 400)
    return () => clearTimeout(timer)
  }, [skills, remoteReady])

  const toggleFavorite = (id: string) =>
    setSkills((prev) => prev.map((s) => (s.id === id ? { ...s, favorite: !s.favorite } : s)))

  const changeLevel = (id: string, level: SkillLevel) => {
    const skill = skills.find((s) => s.id === id)
    setSkills((prev) => prev.map((s) => (s.id === id ? { ...s, level } : s)))
    toast.success("Level saved", {
      description: `${skill?.name} is now level ${level}.`,
    })
  }

  const entries = skillEntries(skills, archetype)
  const selectedSkill = skills.find((s) => s.id === selectedId)
  const position = selectedId ? order.indexOf(selectedId) : -1
  const stepTo = (offset: number) => {
    const next = order[position + offset]
    return next ? () => setSelectedId(next) : undefined
  }

  // Pressing the open card again closes the panel.
  const select = (id: string) => setSelectedId((current) => (current === id ? null : id))

  return (
    <div
      className="flex min-h-[calc(100dvh-3.5rem)]"
      onKeyDown={(e) => {
        // Esc inside a dialog (the level editor) belongs to that dialog, not the panel.
        const inDialog = e.target instanceof Element && e.target.closest("[role=dialog]")
        if (e.key === "Escape" && selectedId && !inDialog) setSelectedId(null)
      }}
    >
      <div className="mx-auto grid min-w-0 max-w-page flex-1 gap-8 px-4 py-8 md:px-8 lg:grid-cols-[22rem_1fr]">
        <aside className="space-y-6 lg:sticky lg:top-22 lg:self-start">
          <ArchetypeRadar skills={skills} active={archetype} scheme={scheme} />
          <SectionNav value={section} onChange={setSection} />
          <CategorySchemeToggle value={scheme} onChange={setScheme} />
          <ThemeToggle />
        </aside>

        <main className="min-w-0 space-y-8">
          {section === "skills" && (
            <>
              <ArchetypeFilter value={archetype} onChange={setArchetype} />
              <SkillsList
                entries={entries}
                scheme={scheme}
                showArchetypes={archetype === "all"}
                onToggleFavorite={toggleFavorite}
                selectedId={selectedId}
                onSelect={select}
                onOrderChange={setOrder}
              />
            </>
          )}
          {section === "domains" && <DomainsView />}
          {section === "language" && <LanguageView />}
        </main>
      </div>

      {section === "skills" && selectedSkill && (
        <SkillDetailPanel
          // Remount per skill so an unsaved level edit doesn't carry over to the next one.
          key={selectedSkill.id}
          skill={selectedSkill}
          target={entries.find((e) => e.skill.id === selectedSkill.id)?.target}
          onToggleFavorite={toggleFavorite}
          onChangeLevel={changeLevel}
          onPrevious={position > 0 ? stepTo(-1) : undefined}
          onNext={stepTo(1)}
          onClose={() => setSelectedId(null)}
          // Splits the screen: a full-height column on the right (over the page on small screens).
          className="fixed inset-x-0 top-14 bottom-0 z-30 overflow-y-auto border-l lg:sticky lg:inset-auto lg:top-14 lg:h-[calc(100dvh-3.5rem)] lg:w-[480px] lg:shrink-0"
        />
      )}
    </div>
  )
}
