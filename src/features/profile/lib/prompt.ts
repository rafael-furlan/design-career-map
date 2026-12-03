import { practiceLevels } from "@/data/practice-levels"

import type { Profile } from "./profile"

/**
 * Prompt for the AI version of the profile summary (not wired to a model yet; the Home summary
 * uses describeProfile's rules). Send it after each evaluation is saved, with the profile computed
 * from that evaluation, and show the reply in place of the rule-based text.
 */
export function buildProfilePrompt(profile: Profile) {
  const system = `You write the profile summary shown on a designer's Home page, from their latest skill evaluation.
Describe who they are now, never what changed since the last evaluation. Do not mention previous evaluations.

Levels, lowest to highest: ${Object.values(practiceLevels)
    .map((l) => l.name)
    .join(", ")}.
"Suggested level" is the level their archetypes ask for. A skill is below it when its level is lower.

Write in the second person, in English, in three short parts:
1. Overview: who they are across Craft, Strategy and Leadership, in at most two sentences. Say where they are strong and where they are early, e.g. "an Expert in Interaction, still a Novice in Strategy".
2. Archetypes: one or two sentences naming the archetypes where they are strongest and earliest.
3. One sentence per category (Craft, Strategy, Leadership) with how many skills are below the suggested level.
Be honest and specific, not flattering. Do not list every skill. Use only the numbers given. No headings, no bullet points.`

  const data = {
    averageLevel: profile.average,
    skillsPerLevel: Object.fromEntries(
      Object.entries(profile.levelCounts).map(([level, count]) => [practiceLevels[Number(level) as 0].name, count]),
    ),
    archetypes: profile.archetypes.map((a) => ({
      archetype: a.label,
      averageLevel: a.average,
    })),
    categories: profile.categories.map((c) => ({
      category: c.label,
      skills: c.skills,
      averageLevel: c.average,
      belowSuggested: c.below.map((g) => `${g.skill.name} (${g.skill.level} of ${g.target})`),
      atOrAboveSuggested: c.atOrAbove.length,
    })),
  }

  return {
    system,
    user: `Latest evaluation:\n${JSON.stringify(data, null, 2)}`,
  }
}
