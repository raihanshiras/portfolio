/* Digital Blueprint component catalogue. Descriptions are intentionally concise; status labels distinguish project use from exploration. */
(function () {
  "use strict";
  window.BLUEPRINT_DATA = [
  {
    "id": "component-01",
    "name": "HTML5",
    "category": "Interface & Motion",
    "description": "Markup language used to structure semantic page content.",
    "status": "Used in portfolio and web projects",
    "related": [
      "CSS3",
      "JavaScript"
    ]
  },
  {
    "id": "component-02",
    "name": "CSS3",
    "category": "Interface & Motion",
    "description": "Stylesheet language used for layout, responsive design, visual systems, and motion styling.",
    "status": "Used in portfolio and web projects",
    "related": [
      "HTML5",
      "JavaScript",
      "GSAP"
    ]
  },
  {
    "id": "component-03",
    "name": "JavaScript",
    "category": "Interface & Motion",
    "description": "The programming language powering browser interactions, application behavior, and client-side logic.",
    "status": "Used in active projects",
    "related": [
      "HTML5",
      "CSS3",
      "React",
      "GSAP",
      "REST APIs"
    ]
  },
  {
    "id": "component-04",
    "name": "React",
    "category": "Interface & Motion",
    "description": "Component-based UI library used to build interactive interfaces and application frontends.",
    "status": "Used in application projects",
    "related": [
      "JavaScript",
      "Next.js",
      "TypeScript",
      "Vite",
      "React Three Fiber"
    ]
  },
  {
    "id": "component-05",
    "name": "Next.js",
    "category": "Interface & Motion",
    "description": "React framework used for production-oriented web applications and routed experiences.",
    "status": "Used in web projects",
    "related": [
      "React",
      "TypeScript",
      "Supabase",
      "Vercel"
    ]
  },
  {
    "id": "component-06",
    "name": "TypeScript",
    "category": "Interface & Motion",
    "description": "Typed JavaScript used to make larger application codebases easier to reason about.",
    "status": "Used in application projects",
    "related": [
      "JavaScript",
      "React",
      "Next.js",
      "Vite"
    ]
  },
  {
    "id": "component-07",
    "name": "Vite",
    "category": "Interface & Motion",
    "description": "Frontend build tool and development server used in modern JavaScript application workflows.",
    "status": "Used in application projects",
    "related": [
      "JavaScript",
      "React",
      "TypeScript"
    ]
  },
  {
    "id": "component-08",
    "name": "GSAP",
    "category": "Interface & Motion",
    "description": "Animation library used for timeline-based motion and scroll-linked visual experiences.",
    "status": "Used in portfolio interactions",
    "related": [
      "JavaScript",
      "ScrollTrigger",
      "CSS3"
    ]
  },
  {
    "id": "component-09",
    "name": "ScrollTrigger",
    "category": "Interface & Motion",
    "description": "GSAP plugin for synchronizing animation timelines and callbacks with scroll position.",
    "status": "Used in portfolio interactions",
    "related": [
      "GSAP",
      "JavaScript"
    ]
  },
  {
    "id": "component-10",
    "name": "Supabase",
    "category": "Backend & Data",
    "description": "Backend platform used for relational PostgreSQL data, authentication, and application services.",
    "status": "Used in active projects",
    "related": [
      "PostgreSQL",
      "SQL",
      "Authentication",
      "REST APIs",
      "Next.js"
    ]
  },
  {
    "id": "component-11",
    "name": "REST APIs",
    "category": "Backend & Data",
    "description": "HTTP-based interfaces used to connect frontend applications with backend services.",
    "status": "Used in application projects",
    "related": [
      "JavaScript",
      "Supabase",
      "Node.js tooling",
      "Gemini API",
      "Groq API"
    ]
  },
  {
    "id": "component-12",
    "name": "PostgreSQL",
    "category": "Backend & Data",
    "description": "Relational database used by Supabase for structured application data and SQL queries.",
    "status": "Used in active projects",
    "related": [
      "Supabase",
      "SQL"
    ]
  },
  {
    "id": "component-13",
    "name": "SQLite",
    "category": "Backend & Data",
    "description": "Lightweight relational database suited to local development and embedded application storage.",
    "status": "Used in development workflows",
    "related": [
      "SQL"
    ]
  },
  {
    "id": "component-14",
    "name": "Cloudflare D1",
    "category": "Backend & Data",
    "description": "Serverless SQL database built on SQLite and accessed through Cloudflare's platform.",
    "status": "Used in AI Office Network",
    "related": [
      "Cloudflare",
      "Workers",
      "Wrangler",
      "SQL"
    ]
  },
  {
    "id": "component-15",
    "name": "SQL",
    "category": "Backend & Data",
    "description": "Query language used to define, retrieve, and manipulate structured relational data.",
    "status": "Used in database work",
    "related": [
      "PostgreSQL",
      "SQLite",
      "Cloudflare D1",
      "Supabase"
    ]
  },
  {
    "id": "component-16",
    "name": "Authentication",
    "category": "Backend & Data",
    "description": "Identity and access flows used to protect application features and user-specific data.",
    "status": "Implemented in application work",
    "related": [
      "Supabase",
      "REST APIs"
    ]
  },
  {
    "id": "component-17",
    "name": "Cloudflare",
    "category": "Cloud & Engineering",
    "description": "Cloud platform used for edge deployment and application infrastructure.",
    "status": "Used in AI Office Network",
    "related": [
      "Workers",
      "Wrangler",
      "Cloudflare D1"
    ]
  },
  {
    "id": "component-18",
    "name": "Workers",
    "category": "Cloud & Engineering",
    "description": "Cloudflare's serverless runtime for deploying code close to users at the network edge.",
    "status": "Used in AI Office Network",
    "related": [
      "Cloudflare",
      "Wrangler",
      "Cloudflare D1",
      "Workers AI"
    ]
  },
  {
    "id": "component-19",
    "name": "Wrangler",
    "category": "Cloud & Engineering",
    "description": "Cloudflare's command-line tool for local development, configuration, and deployment workflows.",
    "status": "Used in AI Office Network",
    "related": [
      "Cloudflare",
      "Workers",
      "Cloudflare D1"
    ]
  },
  {
    "id": "component-20",
    "name": "Vercel",
    "category": "Cloud & Engineering",
    "description": "Deployment platform used to host frontend applications and portfolio projects.",
    "status": "Used in deployed projects",
    "related": [
      "Next.js",
      "Git",
      "GitHub"
    ]
  },
  {
    "id": "component-21",
    "name": "Git",
    "category": "Cloud & Engineering",
    "description": "Distributed version control used to track changes and manage development history.",
    "status": "Used in all code projects",
    "related": [
      "GitHub",
      "Branches & PRs"
    ]
  },
  {
    "id": "component-22",
    "name": "GitHub",
    "category": "Cloud & Engineering",
    "description": "Code hosting and collaboration platform used for repositories, issues, and pull requests.",
    "status": "Used in all code projects",
    "related": [
      "Git",
      "Branches & PRs",
      "Vercel"
    ]
  },
  {
    "id": "component-23",
    "name": "Branches & PRs",
    "category": "Cloud & Engineering",
    "description": "A collaboration workflow for isolating changes, reviewing diffs, and integrating work safely.",
    "status": "Used in portfolio workflow",
    "related": [
      "Git",
      "GitHub"
    ]
  },
  {
    "id": "component-24",
    "name": "Node.js tooling",
    "category": "Cloud & Engineering",
    "description": "JavaScript runtime and ecosystem tools used for scripts, package management, and development tasks.",
    "status": "Used in development workflows",
    "related": [
      "JavaScript",
      "REST APIs",
      "Vite"
    ]
  },
  {
    "id": "component-25",
    "name": "Gemini API",
    "category": "AI & Spatial Systems",
    "description": "A model API used to connect applications with Google's generative AI capabilities.",
    "status": "Exploring model integrations",
    "related": [
      "LLM APIs",
      "REST APIs"
    ]
  },
  {
    "id": "component-26",
    "name": "Groq API",
    "category": "AI & Spatial Systems",
    "description": "An API platform used to access hosted language models through application requests.",
    "status": "Exploring model integrations",
    "related": [
      "LLM APIs",
      "REST APIs"
    ]
  },
  {
    "id": "component-27",
    "name": "Workers AI",
    "category": "AI & Spatial Systems",
    "description": "Cloudflare's platform for running supported AI models through its developer infrastructure.",
    "status": "Exploring model integrations",
    "related": [
      "Cloudflare",
      "Workers",
      "LLM APIs"
    ]
  },
  {
    "id": "component-28",
    "name": "LLM APIs",
    "category": "AI & Spatial Systems",
    "description": "Hosted model interfaces that let applications send prompts and receive generated outputs.",
    "status": "Exploring model integrations",
    "related": [
      "Gemini API",
      "Groq API",
      "Workers AI",
      "REST APIs"
    ]
  },
  {
    "id": "component-29",
    "name": "Three.js",
    "category": "AI & Spatial Systems",
    "description": "JavaScript 3D library used to create and render real-time scenes in the browser.",
    "status": "Used in spatial experiments",
    "related": [
      "WebGL",
      "React Three Fiber"
    ]
  },
  {
    "id": "component-30",
    "name": "React Three Fiber",
    "category": "AI & Spatial Systems",
    "description": "React renderer for Three.js that expresses 3D scenes using React components.",
    "status": "Exploring spatial interfaces",
    "related": [
      "React",
      "Three.js",
      "WebGL"
    ]
  },
  {
    "id": "component-31",
    "name": "WebGL",
    "category": "AI & Spatial Systems",
    "description": "Browser graphics API for rendering interactive 2D and 3D content with GPU acceleration.",
    "status": "Exploring spatial graphics",
    "related": [
      "Three.js",
      "React Three Fiber"
    ]
  },
  {
    "id": "component-32",
    "name": "Hand tracking",
    "category": "AI & Spatial Systems",
    "description": "Computer-vision interaction technique for detecting hand landmarks and interpreting gestures.",
    "status": "Used in PHYSIX experiments",
    "related": [
      "WebGL",
      "Three.js"
    ]
  }
];
})();
