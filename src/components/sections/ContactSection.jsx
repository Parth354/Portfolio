import React from "react";
import { JourneySection, Narration } from "../journey/Journey";
import { IconLinks, ResumeLinks } from "./shared";
import { PROFILE } from "../../data/profile";
import { setView } from "../../view";

const STEPS = [
  () => (
    <Narration
      kicker="Back home"
      title="Let's build something"
      actions={
        <>
          <IconLinks />
          <ResumeLinks />
          <button type="button" className="n-return" onClick={() => setView("2d")}>
            Return to Earth (2D view)
          </button>
        </>
      }
    >
      <p>Have a role, a project or an automation problem? Send me a message.</p>
      <p>
        <a className="n-email" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
      </p>
    </Narration>
  ),
];

export default function ContactSection() {
  return <JourneySection id="contact-section" label="Contact" steps={STEPS} />;
}
