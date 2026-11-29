import React, { useEffect, useRef, useState } from "react";
import "./portfolio2d.css";
import { setView } from "../../view";
import {
  PROFILE,
  EXPERIENCE,
  PROJECTS,
  SKILLS,
  EDUCATION,
  RESUME_URL,
} from "../../data/profile";

const NAV = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

const featured = PROJECTS.filter((p) => p.featured);
const other = PROJECTS.filter((p) => !p.featured);

/* ---------- small icons ---------- */
const ExternalIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17 17 7M9 7h8v8" />
  </svg>
);
const OrbitIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 2c3 2.5 4 6 4 10l-1.5 4h-5L8 12c0-4 1-7.5 4-10z" />
    <circle cx="12" cy="9" r="1.6" />
    <path d="M8.5 13 6 17l3-.8M15.5 13l2.5 4-3-.8M11 19.5c.3 1.2.6 2 1 2.5.4-.5.7-1.3 1-2.5" />
  </svg>
);
const SOCIAL_PATHS = {
  LinkedIn:
    "M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z",
  GitHub:
    "M12 0a12 12 0 0 0-3.8 23.39c.6.11.82-.26.82-.58v-2.23c-3.34.73-4.03-1.42-4.03-1.42-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.6-2.67-.31-5.47-1.34-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.62-5.48 5.92.43.37.82 1.1.82 2.22v3.29c0 .32.21.7.82.58A12 12 0 0 0 12 0z",
  // Codolio: generic "coding profile" mark (code brackets in a rounded square)
  Codolio:
    "M5 2h14a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zm4.3 5.3L4.6 12l4.7 4.7 1.4-1.4L7.4 12l3.3-3.3-1.4-1.4zm5.4 0-1.4 1.4 3.3 3.3-3.3 3.3 1.4 1.4 4.7-4.7-4.7-4.7z",
  LeetCode:
    "M13.48 0a1.37 1.37 0 0 0-.96.44L7.12 6.23l-3.86 4.12a5.27 5.27 0 0 0-1.33 4.98 5.94 5.94 0 0 0 1.62 2.84l4.28 4.19c2.25 2.17 5.85 2.13 8.06-.07l2.4-2.4a1.38 1.38 0 0 0-1.95-1.95l-2.4 2.39a3.02 3.02 0 0 1-4.2.04l-4.28-4.2a2.88 2.88 0 0 1-.9-2.78 2.55 2.55 0 0 1 .62-1.17L9.13 8.1c1.06-1.13 3.2-1.27 4.43-.27l3.5 2.83a1.38 1.38 0 0 0 1.73-2.15l-3.5-2.83a6.1 6.1 0 0 0-2.77-1.2l2.01-2.16A1.38 1.38 0 0 0 13.48 0zm-2.86 12.82a1.38 1.38 0 1 0 0 2.76h10.17a1.38 1.38 0 1 0 0-2.76z",
};
const SOCIALS = [
  { label: "LinkedIn", href: PROFILE.linkedin },
  { label: "GitHub", href: PROFILE.github },
  { label: "LeetCode", href: PROFILE.leetcode },
  { label: "Codolio", href: PROFILE.codolio },
];

/* ---------- hero diagram: the career drawn as a launch trajectory ---------- */
function Trajectory() {
  return (
    <svg
      className="trajectory"
      viewBox="0 0 480 420"
      role="img"
      aria-label="Career trajectory: MAIT 2022, Krsh Welfare Foundation 2025, Humming Bird Web Solutions 2026, Exotel now."
    >
      <defs>
        <linearGradient id="tj-grad" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--teal)" />
          <stop offset="55%" stopColor="var(--gold)" />
          <stop offset="100%" stopColor="var(--magenta)" />
        </linearGradient>
        <radialGradient id="tj-planet-grad" cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffe7a8" />
          <stop offset="55%" stopColor="var(--gold)" />
          <stop offset="100%" stopColor="#5a3a08" />
        </radialGradient>
        <filter id="tj-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* star-chart graticule */}
      <g className="tj-grid" aria-hidden="true">
        <circle cx="424" cy="96" r="90" />
        <circle cx="424" cy="96" r="180" />
        <circle cx="424" cy="96" r="270" />
        <circle cx="424" cy="96" r="360" />
      </g>

      <path
        className="tj-path"
        pathLength="1"
        stroke="url(#tj-grad)"
        filter="url(#tj-glow)"
        d="M 30 370 C 120 360 170 300 210 250 C 260 190 320 150 386 110"
      />

      {/* orbit insertion around the current company */}
      <g className="tj-orbit">
        <ellipse cx="424" cy="96" rx="42" ry="14" transform="rotate(-20 424 96)" />
        <circle className="tj-planet" cx="424" cy="96" r="10" fill="url(#tj-planet-grad)" filter="url(#tj-glow)" />
      </g>

      <g className="tj-point" style={{ "--d": "0.1s" }}>
        <circle cx="30" cy="370" r="5" />
        <text x="22" y="396"><tspan className="tj-name">MAIT, CSE</tspan><tspan x="22" dy="17">2022, launch</tspan></text>
      </g>
      <g className="tj-point" style={{ "--d": "0.55s" }}>
        <circle cx="139" cy="325" r="5" />
        <text x="152" y="335"><tspan className="tj-name">Krsh Welfare Foundation</tspan><tspan x="152" dy="17">2025, AI chatbots</tspan></text>
      </g>
      <g className="tj-point" style={{ "--d": "1s" }}>
        <circle cx="275" cy="186" r="5" />
        <text x="289" y="196"><tspan className="tj-name">Humming Bird</tspan><tspan x="289" dy="17">2026, web engineering</tspan></text>
      </g>
      <g className="tj-point tj-now" style={{ "--d": "1.45s" }}>
        <circle className="tj-halo" cx="424" cy="96" r="9" />
        <text x="352" y="44"><tspan className="tj-name">Exotel</tspan><tspan x="352" dy="17">Now, AI automation</tspan></text>
      </g>
    </svg>
  );
}

/* ---------- the rocket: click it to fly into the 3D journey ---------- */
const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function RocketGlyph() {
  return (
    <svg className="rocket-svg" viewBox="0 0 64 120" aria-hidden="true">
      <g className="rocket-flame">
        <path d="M24 92 Q32 124 40 92 Z" fill="var(--gold)" />
        <path d="M27 92 Q32 112 37 92 Z" fill="#fff4cf" />
      </g>
      <path d="M20 70 L8 92 L22 86 Z" fill="var(--magenta)" />
      <path d="M44 70 L56 92 L42 86 Z" fill="var(--magenta)" />
      <path d="M32 4 C46 18 48 44 46 70 L44 90 H20 L18 70 C16 44 18 18 32 4 Z" fill="#f4f2fa" />
      <path d="M32 4 C40 12 44 24 45 36 H19 C20 24 24 12 32 4 Z" fill="var(--magenta)" />
      <circle cx="32" cy="52" r="8" fill="#1d1a2e" stroke="var(--teal)" strokeWidth="3" />
      <path d="M28 90 H36 V96 H28 Z" fill="#9a96ae" />
    </svg>
  );
}

function useLaunch() {
  const [launching, setLaunching] = useState(false);
  const launch = () => {
    if (launching) return;
    if (prefersReducedMotion()) return setView("3d");
    setLaunching(true);
    setTimeout(() => setView("3d"), 900);
  };
  return [launching, launch];
}

function RocketLauncher({ launching, onLaunch }) {
  return (
    <button
      type="button"
      className={`rocket ${launching ? "is-launching" : ""}`}
      onClick={onLaunch}
      aria-label="Launch the rocket: fly into the 3D journey"
    >
      <RocketGlyph />
      <span className="rocket-label">
        <strong>Launch the 3D journey</strong>
        <span>Click the rocket</span>
      </span>
    </button>
  );
}

// Same warp engine as the 3D loader (defined in index.html), so the launch
// and the loading screen are one continuous animation.
function Warp({ active }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    if (!active || !canvasRef.current || !window.__startWarp) return;
    const warp = window.__startWarp(canvasRef.current, 0.006);
    warp.speedTo(0.03);
    return () => warp.stop();
  }, [active]);
  return (
    <div className={`warp ${active ? "is-on" : ""}`} aria-hidden="true">
      {active && <canvas ref={canvasRef} className="warp-canvas" />}
    </div>
  );
}

/* ---------- architecture strip for a case study ---------- */
function Flow({ steps }) {
  return (
    <ol className="flow" aria-label="How it works">
      {steps.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ol>
  );
}

function CaseStudy({ p }) {
  return (
    <article className="case" style={{ "--hue": `var(--${p.hue || "teal"})` }}>
      <header className="case-head">
        <div>
          <h3>{p.title}</h3>
          <p className="case-summary">{p.summary}</p>
        </div>
        {p.links.length > 0 && (
          <div className="case-links">
            {p.links.map((l, i) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className={i === 0 ? "btn btn-solid" : "btn btn-line"}>
                {l.label}
                <ExternalIcon />
              </a>
            ))}
          </div>
        )}
      </header>

      <Flow steps={p.flow} />

      <div className="case-body">
        <div>
          <h4>Problem</h4>
          <p>{p.problem}</p>
        </div>
        <div>
          <h4>What I built</h4>
          <p>{p.built}</p>
        </div>
      </div>

      <dl className="case-results">
        {p.results.map((r) => (
          <div key={r.label}>
            <dt>{r.value}</dt>
            <dd>{r.label}</dd>
          </div>
        ))}
      </dl>

      <p className="case-tech">
        <span className="visually-hidden">Stack: </span>
        {p.tech.join(", ")}
      </p>
      {p.note && <p className="case-note">{p.note}</p>}
    </article>
  );
}

/* ---------- page ---------- */
export default function Portfolio2D() {
  const [active, setActive] = useState("");
  const [launching, launch] = useLaunch();

  // Highlight the nav link for the section in view
  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="p2d">
      <a className="skip-link" href="#work">Skip to work</a>

      <header className="topbar">
        <div className="wrap topbar-inner">
          <a href="#top" className="wordmark">Parth Bajaj</a>
          <nav aria-label="Sections" className="topnav">
            {NAV.map((n) => (
              <a key={n.id} href={`#${n.id}`} aria-current={active === n.id ? "true" : undefined}>
                {n.label}
              </a>
            ))}
          </nav>
          <div className="topbar-actions">
            <button type="button" className="btn btn-ghost" onClick={launch} aria-label="Fly into the 3D journey">
              <OrbitIcon />
              <span>3D journey</span>
            </button>
            <a className="btn btn-solid" href={RESUME_URL} target="_blank" rel="noopener noreferrer">
              Resume
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        {/* ---------- HERO ---------- */}
        <section className="hero-panel wrap">
        <div className="hero">
          <div className="hero-copy">
            <picture>
              <source srcSet="/profile.webp" type="image/webp" />
              <img className="avatar" src="/profile.jpg" alt="Portrait of Parth Bajaj" width="72" height="72" fetchpriority="high" />
            </picture>
            <h1>Parth Bajaj</h1>
            <p className="hero-role">
              Forward Deployment Engineer at Exotel, building AI automation.
            </p>
            <p className="hero-lead">
              I build IVR flows and voice bot integrations for enterprise customers, and internal AI
              tools that speed up delivery. Outside work: AI agents, full stack web and Android apps.
            </p>
            <div className="hero-actions">
              <a className="btn btn-solid btn-lg" href={RESUME_URL} target="_blank" rel="noopener noreferrer">
                View resume
              </a>
              <a className="btn btn-line btn-lg" href={`mailto:${PROFILE.email}`}>
                Email me
              </a>
              <ul className="socials" aria-label="Profiles">
                {SOCIALS.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label}>
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                        <path d={SOCIAL_PATHS[s.label]} />
                      </svg>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <p className="status">Based in {PROFILE.location}</p>
          </div>
          <div className="hero-visual">
            <Trajectory />
            <RocketLauncher launching={launching} onLaunch={launch} />
          </div>
        </div>
        </section>

        {/* ---------- WORK ---------- */}
        <section id="work" className="block wrap">
          <h2 className="block-title">Selected work</h2>
          <div className="block-body">
            {featured.map((p) => (
              <CaseStudy key={p.title} p={p} />
            ))}

            <h3 className="sub-title">Other work</h3>
            <ul className="other">
              {other.map((p) => (
                <li key={p.title}>
                  <div>
                    <h4>{p.title}</h4>
                    <p>{p.summary}</p>
                    <p className="other-tech">{p.tech.join(", ")}</p>
                  </div>
                  {p.links.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="text-link">
                      {l.label}
                      <ExternalIcon />
                    </a>
                  ))}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- EXPERIENCE ---------- */}
        <section id="experience" className="block wrap">
          <h2 className="block-title">Experience</h2>
          <div className="block-body">
            <ol className="timeline">
              {EXPERIENCE.map((job) => (
                <li key={job.company} className={job.current ? "is-current" : undefined} style={{ "--hue": `var(--${job.hue})` }}>
                  <p className="tl-date">{job.period}</p>
                  <span className="tl-node" aria-hidden="true" />
                  <div>
                    <h3>
                      {job.role}
                      <span className="tl-company">
                        {job.company}, {job.location}
                      </span>
                    </h3>
                    <ul>
                      {job.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- SKILLS ---------- */}
        <section id="skills" className="block wrap">
          <h2 className="block-title">Skills</h2>
          <div className="block-body">
            <div className="skill-grid">
              {SKILLS.map((g, i) => (
                <div key={g.group} className="skill-group" style={{ "--hue": `var(--${["teal", "gold", "magenta"][i % 3]})` }}>
                  <h3>{g.group}</h3>
                  <ul>
                    {g.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- EDUCATION + ACHIEVEMENTS ---------- */}
        <section id="education" className="block wrap">
          <h2 className="block-title">Education</h2>
          <div className="block-body">
            <dl className="numbers">
              <div><dt>8.74</dt><dd>CGPA in B.Tech CSE</dd></div>
              <div><dt>1000+</dt><dd>problems on LeetCode, Codeforces and GfG</dd></div>
              <div><dt>1750</dt><dd>max LeetCode rating</dd></div>
              <div><dt>3rd</dt><dd>prize, Pitch Your Idea 2.0</dd></div>
            </dl>
            <ul className="plain schools">
              {EDUCATION.map((e) => (
                <li key={e.school}>
                  <h3>{e.school}</h3>
                  <p>{e.detail}</p>
                  <p className="muted">{e.period}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- CONTACT: a night-sky bookend to the hero ---------- */}
        <section id="contact" className="hero-panel contact-panel wrap">
          <div className="contact-inner">
            <div>
              <h2>Let's talk</h2>
              <p>Have a role, a project or an automation problem? Send me a message.</p>
              <a className="contact-email" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
              <ul className="contact-links">
                {SOCIALS.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-link">
                      {s.label}
                      <ExternalIcon />
                    </a>
                  </li>
                ))}
                <li>
                  <a href={RESUME_URL} download="Parth_Bajaj_Resume.pdf" className="text-link">Download resume</a>
                </li>
              </ul>
            </div>
            <div className="contact-rocket">
              <p>Prefer the scenic route?</p>
              <RocketLauncher launching={launching} onLaunch={launch} />
            </div>
          </div>
        </section>
      </main>

      <footer className="footer wrap">
        <p>© {new Date().getFullYear()} Parth Bajaj</p>
        <p>Built with React and three.js</p>
      </footer>
      <Warp active={launching} />
    </div>
  );
}
