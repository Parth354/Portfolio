// Single source of truth for resume facts used by both the 2D and 3D views.
// To update the resume, replace public/Parth_Bajaj_Resume.pdf.
export const RESUME_URL = "/Parth_Bajaj_Resume.pdf";

export const PROFILE = {
  name: "Parth Bajaj",
  role: "Forward Deployment Engineer",
  focus: "AI Automation",
  company: "Exotel",
  location: "Gurugram, India",
  email: "parthbajaj05@gmail.com",
  linkedin: "https://linkedin.com/in/parth354",
  github: "https://github.com/parth354",
  leetcode: "https://leetcode.com/parth354",
  codolio: "https://codolio.com/profile/Parth354",
};

export const EXPERIENCE = [
  {
    company: "Exotel",
    hue: "gold",
    role: "Forward Deployment Engineer – AI Automation",
    period: "Aug 2026 – Present",
    year: "2026",
    location: "Gurugram",
    current: true,
    summary:
      "Builds IVR flows, voice bots and CRM solutions for enterprise customers. Internally, built an AI that reviews SOWs against Jira, Confluence and past scopes, targeting a ~72% cut in scoping time.",
    points: [
      "Designs and builds IVR flows, custom CRM solutions and voice bot integrations for enterprise customers.",
      "Internal project: built a Salesforce-integrated AI automation that runs when an SE attaches a Statement of Work to a case. It cross-checks the SOW against prior SOWs, Confluence pages and Jira tickets to flag inconsistencies and assess feasibility.",
      "Internal project: a checklist generator that writes a SOW-specific checklist in Salesforce to catch incomplete or infeasible requirements before delivery handoff. Designed to cut scoping from a 54-day average to a 15-day target (~72%).",
    ],
  },
  {
    company: "Humming Bird Web Solutions",
    hue: "magenta",
    role: "Software Developer Intern",
    period: "Jan 2026 – Jul 2026",
    year: "2026",
    location: "Pune",
    summary:
      "Headless Magento storefronts in Next.js, TypeScript and GraphQL. Secured 5+ checkout flows and raised Lighthouse from 56 to 91.",
    points: [
      "Developed 7+ responsive storefront components with React, Next.js, TypeScript and GraphQL for a Magento headless migration across international storefronts.",
      "Implemented authentication and authorization across 5+ checkout workflows: server-side reCAPTCHA, CSRF protection, secure sessions and request validation.",
      "Raised Lighthouse Performance from 56 to 91 and cut Largest Contentful Paint by 40% with query optimization and lazy loading.",
    ],
  },
  {
    company: "Krsh Welfare Foundation",
    hue: "teal",
    role: "Junior Developer Intern – AI Chatbots",
    period: "Jul 2025 – Aug 2025",
    year: "2025",
    location: "Remote",
    summary:
      "Python + LangChain RAG backend with REST endpoints, live on the ISKCON Gurugram website.",
    points: [
      "Developed a Python and LangChain RAG backend with REST endpoints to process user queries.",
      "Integrated the chatbot into the ISKCON Gurugram website and supported its production deployment.",
    ],
  },
];

// Featured projects are written as short case studies.
// `flow` is the architecture strip: the main stages, left to right.
export const PROJECTS = [
  {
    title: "Chain-of-Thought Geospatial AI Analyzer",
    short: "SpatialMind",
    hue: "teal",
    category: "AI",
    featured: true,
    summary: "An AI agent that turns plain-language questions into multi-step GIS workflows.",
    problem:
      "GIS analysis needs expert tools and many manual steps. Most people cannot ask a map a question in plain language.",
    built:
      "A ReAct / chain-of-thought agent on Gemini and Claude that orchestrates 39+ GIS tools: buffering, spatial joins, elevation clipping. FastAPI WebSockets and Redis Pub/Sub stream each Thought → Action → Observation step live to a Leaflet console. A Celery engine runs vector and raster jobs on 50MB+ datasets without blocking the API, and a FAISS index finds the right dataset.",
    results: [
      { value: "39+", label: "GIS tools the agent can call" },
      { value: "<1s", label: "latency to stream each reasoning step" },
      { value: "50MB+", label: "datasets processed off the API thread" },
    ],
    flow: ["Natural-language query", "ReAct agent", "39+ GIS tools", "Celery workers", "Live map"],
    tech: ["FastAPI", "React", "LangChain", "Celery", "Redis", "PostGIS", "WebSockets", "FAISS"],
    links: [
      { label: "Live demo", href: "https://spatialmind.vercel.app/" },
      { label: "Code", href: "https://github.com/Parth354/COT-Geospatial" },
    ],
  },
  {
    title: "SOW Reviewer and Checklist Generator",
    short: "Exotel SOW automation",
    hue: "gold",
    category: "AI",
    featured: true,
    work: true,
    summary: "An internal AI tool inside Salesforce that reviews a Statement of Work and generates a checklist before delivery starts.",
    problem:
      "Enterprise scoping took 54 days on average. Incomplete or infeasible requirements were found late, which caused rescoping rounds.",
    built:
      "A Salesforce-integrated automation that runs when an SE attaches a SOW to a case. It cross-checks the SOW against prior SOWs, Confluence project pages and Jira tickets, flags inconsistencies, assesses technical feasibility, and writes a SOW-specific checklist back into Salesforce.",
    results: [
      { value: "54 → 15", label: "days: scoping target (average to goal)" },
      { value: "~72%", label: "planned cut in scoping time" },
      { value: "3", label: "sources checked: past SOWs, Confluence, Jira" },
    ],
    flow: ["SOW attached in Salesforce", "Cross-check: SOWs, Confluence, Jira", "Feasibility review", "Checklist in Salesforce"],
    tech: ["Salesforce", "AI automation", "Confluence", "Jira"],
    links: [],
    note: "Internal Exotel project. Details are limited to what is public.",
  },
  {
    title: "Cosmic Jewels",
    short: "Cosmic Jewels",
    hue: "magenta",
    category: "Web",
    featured: true,
    summary: "A jewellery store I built end to end: headless web storefront plus an Android app, with real payments.",
    problem:
      "A small jewellery business needed an online store and a mobile app that share one catalog and one checkout.",
    built:
      "A headless Next.js storefront on a Magento backend with a 140+ product catalog, customer accounts and a content blog, plus SEO metadata, next/image optimization and Meta Pixel tracking. Razorpay accepts card and UPI payments on web and Android. The companion Android app has 10+ screens in Kotlin (MVVM, Coroutines) with Firebase Auth, Firestore and Room.",
    results: [
      { value: "140+", label: "products in the catalog" },
      { value: "2", label: "platforms on one checkout: web and Android" },
      { value: "10+", label: "screens in the Play Store app" },
    ],
    flow: ["Next.js storefront", "Android app", "Magento catalog", "Razorpay checkout"],
    tech: ["Next.js", "Magento", "Kotlin", "MVVM", "Firebase", "Razorpay"],
    links: [
      { label: "Website", href: "https://cosmicjewels.shop" },
      { label: "Google Play", href: "https://play.google.com/store/apps/details?id=com.jewels.cosmic" },
    ],
  },
  {
    title: "ISKCON Gurugram Chatbot",
    category: "AI",
    summary: "RAG-based assistant with a Python + LangChain backend, live in production.",
    tech: ["Python", "LangChain", "RAG"],
    links: [{ label: "Site", href: "https://iskcongurugram.com/" }],
  },
  {
    title: "AI Extension for VS Code",
    category: "AI",
    summary: "VS Code extension that brings Gemini, Mistral and OpenAI into the editor.",
    tech: ["TypeScript", "Node.js", "LLM APIs"],
    links: [{ label: "Code", href: "https://github.com/Parth354/ai-chat-extension" }],
  },
  {
    title: "Property Paradise",
    category: "Web",
    summary: "Rental platform with Firebase auth, property listings and CI/CD on Vercel.",
    tech: ["Next.js", "Firebase", "Tailwind CSS"],
    links: [{ label: "Live", href: "https://propertyparadise.vercel.app/" }],
  },
  {
    title: "Guardian Wheels",
    category: "App",
    summary: "Android anti-theft car protection app.",
    tech: ["Kotlin", "Firebase", "Geo APIs"],
    links: [{ label: "Code", href: "https://github.com/Parth354/Guardian-Wheels-App" }],
  },
];

export const SKILLS = [
  { group: "Languages", items: ["Java", "Python", "C++", "TypeScript", "JavaScript", "Kotlin", "SQL"] },
  { group: "Backend & APIs", items: ["Node.js", "Express.js", "FastAPI", "REST", "GraphQL", "WebSockets", "Celery"] },
  { group: "Frontend & Mobile", items: ["React", "Next.js", "HTML", "CSS", "Android (Kotlin, MVVM)"] },
  { group: "Databases", items: ["PostgreSQL", "MongoDB", "Redis", "Firestore", "FAISS"] },
  { group: "AI & Automation", items: ["LangChain", "RAG", "Gemini API", "Salesforce integration", "IVR and voice bots"] },
  { group: "Tools", items: ["Git", "GitHub Actions", "Docker", "Linux", "Postman", "Jira", "Confluence"] },
];

export const EDUCATION = [
  {
    school: "Maharaja Agrasen Institute of Technology (GGSIPU)",
    detail: "B.Tech in Computer Science and Engineering, CGPA 8.74/10",
    period: "2022 – 2026",
  },
  {
    school: "St. Mark’s Senior Secondary School",
    detail: "CBSE Class XII, 94%",
    period: "2022",
  },
];

export const ACHIEVEMENTS = [
  { icon: "🧩", label: "1000+ Problems", desc: "LeetCode max rating 1750", text: "Solved 1,000+ problems on LeetCode, Codeforces and GeeksforGeeks. Max LeetCode rating 1750." },
  { icon: "🎓", label: "8.74 CGPA", desc: "B.Tech CSE, MAIT" },
  { icon: "📱", label: "Published App", desc: "Cosmic Jewels on Play" },
  { icon: "🏆", label: "3rd Prize", desc: "Pitch Your Idea 2.0", text: "3rd Prize at Pitch Your Idea 2.0 for a hardware-integrated car-safety solution." },
];
