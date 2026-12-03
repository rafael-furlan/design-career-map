import type { SkillLevel } from "@/types/skill"

export type PracticeLevel = {
  name: string
  description: string
  /** Shown in this order on the level card. */
  attributes: { label: string; value: string }[]
}

const attribute = (label: string, value: string) => ({ label, value })

/** What each proficiency level means. Level 0 has no definition in the framework. */
export const practiceLevels: Record<SkillLevel, PracticeLevel> = {
  0: {
    name: "Not started",
    description: "No knowledge or practice in this skill yet.",
    attributes: [],
  },
  1: {
    name: "Novice",
    description:
      "Want to learn for career development. Never done it, knowledge is theoretical only. I am interested in this.",
    attributes: [
      attribute("Knowledge", "Theoretical"),
      attribute("Teaching/Coaching", "Learning mode"),
      attribute("Pairing", "Cannot lead"),
      attribute("Influence", "N/A"),
      attribute("Recognition of skill", "N/A"),
      attribute("Environment", "Needs a safe environment to deliver"),
    ],
  },
  2: {
    name: "Advanced beginner",
    description:
      "Practiced some. Knowledge is practical but limited; have played around a little but haven’t gone into depths.",
    attributes: [
      attribute("Knowledge", "Limited practical"),
      attribute("Teaching/Coaching", "Learning mode - Learning to teach"),
      attribute("Pairing", "Can pair and contribute"),
      attribute("Influence", "Learning how to exert influence"),
      attribute("Recognition of skill", "N/A"),
      attribute("Environment", "Needs a safe environment to deliver"),
    ],
  },
  3: {
    name: "Practitioner",
    description:
      "I've worked with it, I've gone into some depth, and I'm comfortable beginning to teach others. I can pair with other TWers and influence at my peer level and with folks I'm teaching. I'm starting to understand how to influence with the client.",
    attributes: [
      attribute("Knowledge", "Practical"),
      attribute("Teaching/Coaching", "Beginning to teach TWers"),
      attribute("Pairing", "Can lead pairing with peers"),
      attribute("Influence", "Can influence at peer level, and is starting to understand how to with client"),
      attribute("Recognition of skill", "Recognized by peers"),
      attribute("Environment", "Can deliver in some complex environments, as long as with more senior team members around"),
    ],
  },
  4: {
    name: "Proficient",
    description:
      "Can lead pairing on a project no matter who their pair is. Very comfortable in the environment and can teach others at different skill levels and in different project situations. Can pair comfortably with anyone including the client. Can influence people in a safe environment, and has experience with more than one project.",
    attributes: [
      attribute("Knowledge", "Practical"),
      attribute("Teaching/Coaching", "Teaching TWers/Clients"),
      attribute("Pairing", "Can lead pairing with clients and TWers"),
      attribute("Influence", "Can influence TWers and client in a safe environment"),
      attribute("Recognition of skill", "Recognized by Thoughtworks"),
      attribute("Environment", "Can deliver in some complex environments, being tech complexity, project size or politics"),
    ],
  },
  5: {
    name: "Expert",
    description:
      "Knowledge & skill in the area is recognized by others, and can share the expertise within the discipline. Can teach others, speak at conferences, influence people with opposing view points and/or in an unknown environment. Done this multiple times in diff situations and contexts. Recognized by your peers in your role, looked to for advice, knowledge and skill, and is comfortable in any situation.",
    attributes: [
      attribute("Knowledge", "Practical"),
      attribute("Teaching/Coaching", "Can teach anyone"),
      attribute("Pairing", "Can lead pairing with anyone"),
      attribute("Influence", "Can influence in any environment"),
      attribute("Recognition of skill", "Recognized by Thoughtworks and outside market"),
      attribute("Environment", "Can deliver regardless of complexity"),
    ],
  },
}
