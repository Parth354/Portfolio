import React from "react";
import { PROFILE, RESUME_URL } from "../../data/profile";

const ICONS = {
  LinkedIn:
    "M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z",
  GitHub:
    "M12 0a12 12 0 0 0-3.8 23.39c.6.11.82-.26.82-.58v-2.23c-3.34.73-4.03-1.42-4.03-1.42-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.6-2.67-.31-5.47-1.34-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.62-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.82.58A12 12 0 0 0 12 0z",
  LeetCode:
    "M13.48 0a1.37 1.37 0 0 0-.96.44L7.12 6.23l-3.86 4.12a5.27 5.27 0 0 0-1.33 4.98 5.94 5.94 0 0 0 1.62 2.84l4.28 4.19c2.25 2.17 5.850 2.13 8.06-.07l2.4-2.4a1.38 1.38 0 0 0-1.95-1.95l-2.4 2.39a3.02 3.02 0 0 1-4.2.04l-4.28-4.2a2.88 2.88 0 0 1-.9-2.78 2.55 2.55 0 0 1 .62-1.17L9.13 8.1c1.06-1.13 3.2-1.27 4.43-.27l3.5 2.83a1.38 1.38 0 0 0 1.73-2.15l-3.5-2.83a6.1 6.1 0 0 0-2.77-1.2l2.01-2.16A1.38 1.38 0 0 0 13.48 0zm-2.86 12.82a1.38 1.38 0 1 0 0 2.76h10.17a1.38 1.38 0 1 0 0-2.76z",
  Codolio:
    "M5 2h14a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zm4.3 5.3L4.6 12l4.7 4.7 1.4-1.4L7.4 12l3.3-3.3-1.4-1.4zm5.4 0-1.4 1.4 3.3 3.3-3.3 3.3 1.4 1.4 4.7-4.7-4.7-4.7z",
  Email:
    "M2 5.5A2.5 2.5 0 0 1 4.5 3h15A2.5 2.5 0 0 1 22 5.5v13a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 18.5v-13zm2.2.3 7.8 6 7.8-6H4.2zM20 7.6l-7.4 5.7a1 1 0 0 1-1.2 0L4 7.6v10.9c0 .3.2.5.5.5h15c.3 0 .5-.2.5-.5V7.6z",
};

const LINKS = [
  { label: "LinkedIn", href: PROFILE.linkedin },
  { label: "GitHub", href: PROFILE.github },
  { label: "LeetCode", href: PROFILE.leetcode },
  { label: "Codolio", href: PROFILE.codolio },
  { label: "Email", href: `mailto:${PROFILE.email}` },
];

export function IconLinks() {
  return (
    <div className="icon-links">
      {LINKS.map((l) => (
        <a
          key={l.label}
          href={l.href}
          aria-label={l.label}
          title={l.label}
          {...(l.label !== "Email" && { target: "_blank", rel: "noopener noreferrer" })}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={ICONS[l.label]} />
          </svg>
        </a>
      ))}
    </div>
  );
}

export function ResumeLinks() {
  return (
    <p className="n-links">
      <a href={RESUME_URL} target="_blank" rel="noopener noreferrer">View resume</a>
      <a href={RESUME_URL} download="Parth_Bajaj_Resume.pdf">Download</a>
    </p>
  );
}
