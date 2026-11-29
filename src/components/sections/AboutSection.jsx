import React from "react";
import { JourneySection, Narration } from "../journey/Journey";
import { IconLinks, ResumeLinks } from "./shared";

// The pilot's portrait, shown above the first beat
const Portrait = () => (
  <picture className="n-portrait">
    <source srcSet="/profile.webp" type="image/webp" />
    <img src="/profile.jpg" alt="Parth Bajaj" width="96" height="96" />
  </picture>
);

// The story in time order: home planet first, then one world per stop.
// Keep the beat order in sync with the worlds in StoryChapters.jsx.
const STEPS = [
  () => (
    <Narration
      media={<Portrait />}
      kicker="Meet the pilot"
      title="Parth Bajaj"
      actions={
        <>
          <IconLinks />
          <ResumeLinks />
        </>
      }
    >
      <p>Forward Deployment Engineer at Exotel. I build IVR flows and voice bots for enterprise customers, and internal AI tools that speed up delivery.</p>
    </Narration>
  ),
  () => (
    <Narration kicker="2025, first stop" title="Krsh Welfare Foundation" hue="teal">
      <p>Built a LangChain RAG chatbot and shipped it live on the ISKCON Gurugram website.</p>
    </Narration>
  ),
  () => (
    <Narration kicker="Jan to Jul 2026" title="Humming Bird Web Solutions" hue="magenta">
      <p>Took international storefronts headless with Next.js and GraphQL, secured 5+ checkout flows, and raised Lighthouse from 56 to 91.</p>
    </Narration>
  ),
  () => (
    <Narration kicker="Aug 2026, today" title="Exotel" hue="gold">
      <p>For enterprise customers: IVR flows, voice bots and CRM integrations. Internally: an AI that reviews each SOW against Jira, Confluence and past scopes, aiming to cut scoping from 54 days to 15.</p>
    </Narration>
  ),
];

export default function AboutSection() {
  return <JourneySection id="about-section" label="About" steps={STEPS} />;
}
