import React from "react";
import { JourneySection, Narration } from "../journey/Journey";
import { SKILLS } from "../../data/profile";

// Each beat shows three constellations (SkillsChapter in StoryChapters.jsx).
// Group heading colours match the constellation colours: teal, gold, magenta.
const beat = (title, groups, hue) => () => (
  <Narration kicker="The toolkit" title={title} hue={hue}>
    <dl className="n-skills">
      {groups.map((g, k) => (
        <div key={g.group} style={{ "--hue": `var(--${["teal", "gold", "magenta"][k]})` }}>
          <dt>{g.group}</dt>
          <dd>{g.items.join(", ")}</dd>
        </div>
      ))}
    </dl>
  </Narration>
);

const STEPS = [
  beat("Languages and the web", SKILLS.slice(0, 3), "teal"),
  beat("Data, AI and tools", SKILLS.slice(3), "magenta"),
];

export default function SkillsSection() {
  return <JourneySection id="skills-section" label="Skills" steps={STEPS} />;
}
