import React from "react";
import { JourneySection, Narration } from "../journey/Journey";
import { PROJECTS } from "../../data/profile";

const featured = PROJECTS.filter((p) => p.featured);
const other = PROJECTS.filter((p) => !p.featured);

// Short display titles for the narration
const TITLES = {
  "Chain-of-Thought Geospatial AI Analyzer": "Geospatial AI Analyzer",
  "SOW Reviewer and Checklist Generator": "SOW Reviewer",
  "Cosmic Jewels": "Cosmic Jewels",
};

const Links = ({ links }) =>
  links.length ? (
    <p className="n-links">
      {links.map((l) => (
        <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
          {l.label}
        </a>
      ))}
    </p>
  ) : (
    <p className="n-note">Internal Exotel project</p>
  );

const STEPS = [
  ...featured.map((p, i) => () => (
    <Narration
      kicker={`Project ${i + 1} of ${featured.length}${p.work ? ", internal at Exotel" : ""}`}
      title={TITLES[p.title] || p.title}
      hue={p.hue}
      actions={<Links links={p.links} />}
    >
      <p>{p.summary}</p>
      <p className="n-metric">
        <strong>{p.results[0].value}</strong> {p.results[0].label}
      </p>
    </Narration>
  )),
  () => (
    <Narration kicker="Smaller missions" title="And a few more" hue="teal">
      <ul className="n-list">
        {other.map((p) => (
          <li key={p.title}>
            <a href={p.links[0]?.href} target="_blank" rel="noopener noreferrer">{p.title}</a>
            <span>{p.summary}</span>
          </li>
        ))}
      </ul>
    </Narration>
  ),
];

export default function ProjectsSection() {
  return <JourneySection id="projects-section" label="Projects" steps={STEPS} />;
}
