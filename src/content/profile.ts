export const profile = {
  name: "Sujahath Siddeek",
  legalName: "M.S. Mohamed Sujahath",
  role: "Backend & AI engineer",
  location: "Colombo, Sri Lanka",
  timeZone: "Asia/Colombo",
  email: "sujahathmhmd@gmail.com",
  github: "https://github.com/SujahathMSM",
  linkedin: "https://www.linkedin.com/in/sujahath-siddeek",
  site: "https://sujahathsiddeek.com",
  phone: "+94 76 843 7143",
  // The downloadable CV in public/. Empty hides every CV link.
  cvUrl: "/Sujahath-Siddeek-Europass-CV.pdf",
  cvLabel: "Europass CV, PDF, 2 pages",
  availability: "Open to remote roles, the UAE and GCC, and relocation to Europe.",
};

/* The strongest measured results, shown under the hero as before → after. */
export const proof = [
  { before: "from 80%", after: "0%", label: "battery polling failures in production", where: "Blue Brand", href: "/work/battery-platform/" },
  { before: "from 5–6 min", after: "15–30 s", label: "edge controller start-up after my fixes", where: "Blue Brand", href: "/work/battery-platform/" },
  { before: "limit 500 ms", after: "123.4 ms", label: "worst-case safety trip, measured on real hardware", where: "GridTwin-HIL", href: "/work/gridtwin/" },
];

/* The hero system map: one layer per stop on the way from a device to an AI answer.
   `projects` are slugs from projects.ts; `proof` is a number already shown elsewhere on the site. */
export type Layer = {
  id: string;
  name: string;
  short: string;
  summary: string;
  proof: { value: string; label: string };
  stack: string[];
  projects: string[];
};

export const systemLayers: Layer[] = [
  {
    id: "devices",
    name: "Devices",
    short: "STM32, ESP32, batteries",
    summary:
      "Batteries, inverters, meters and microcontrollers that talk Modbus RTU over RS485 and CAN. I wire them up, decode their registers and debug the bus when readings go wrong.",
    proof: { value: "4 bugs", label: "safety bugs found and fixed on real hardware (GridTwin)" },
    stack: ["STM32", "ESP32", "Modbus RTU", "RS485", "CAN"],
    projects: ["gridtwin", "battery-platform"],
  },
  {
    id: "edge",
    name: "Edge",
    short: "Raspberry Pi 5",
    summary:
      "Python controllers on Raspberry Pi 5 that poll the devices and keep safety-critical control local. Health checks, retries, last-known-good values and plausibility checks stop device or network faults from reaching a control decision.",
    proof: { value: "80% → 0%", label: "battery polling failures in production, and start-up cut from 5–6 min to 15–30 s" },
    stack: ["Python", "Raspberry Pi 5", "Modbus RTU", "Docker"],
    projects: ["battery-platform", "gridtwin"],
  },
  {
    id: "network",
    name: "Network",
    short: "MQTT, WireGuard",
    summary:
      "MQTT (EMQX) and REST links from the edge to the cloud, and a hand-built WireGuard tunnel that gives a home server behind carrier-grade NAT a public HTTPS address.",
    proof: { value: "Rs 0", label: "a month for a public IP, instead of about Rs 18,400" },
    stack: ["MQTT", "EMQX", "WireGuard", "Caddy", "Oracle Cloud"],
    projects: ["battery-platform", "cgnat"],
  },
  {
    id: "api",
    name: "APIs",
    short: "FastAPI, MCP",
    summary:
      "FastAPI services with REST and WebSocket APIs and a Vue 3 dashboard for operators, plus an MCP server where sign-in, role checks and an audit log sit inside every tool.",
    proof: { value: "3 roles", label: "checked inside every tool, not just at the door (Team Ops MCP)" },
    stack: ["FastAPI", "Pydantic", "WebSocket", "RBAC", "MCP", "Vue 3"],
    projects: ["battery-platform", "team-ops-mcp", "freightops"],
  },
  {
    id: "data",
    name: "Data",
    short: "PostgreSQL",
    summary: "Versioned telemetry in PostgreSQL and TimescaleDB, vector search with pgvector, and Redis for rate limiting.",
    proof: { value: "1.000", label: "recall@5 on AeroIntel's answerable questions, with pgvector" },
    stack: ["PostgreSQL", "TimescaleDB", "pgvector", "Redis"],
    projects: ["battery-platform", "hrflow-cdc", "aerointel"],
  },
  {
    id: "ai",
    name: "AI",
    short: "RAG, agents, evals",
    summary:
      "RAG that refuses when the source doesn't cover a question, vision models that only read while code does the checking, agents that crash-test hardware, and evaluation gates that fail CI when any case gets worse.",
    proof: { value: "17/17", label: "must-not-answer questions caught by AeroIntel" },
    stack: ["RAG", "Multi-agent systems", "Vision LLMs", "LLM evaluation", "Ollama"],
    projects: ["aerointel", "vuln-triage", "shipcheck", "bill-extractor", "evalx", "gridtwin"],
  },
  {
    id: "ship",
    name: "Shipping",
    short: "Docker, CI/CD, Ansible",
    summary:
      "Every layer ships the same way: Docker images, GitLab CI/CD and GitHub Actions, Harbor and Ansible, with multi-architecture builds, staged verification and rollback.",
    proof: { value: "ARM64 + AMD64", label: "release builds from one pipeline" },
    stack: ["Docker", "GitLab CI", "GitHub Actions", "Ansible", "Harbor"],
    projects: ["oci-deploy-kit", "battery-platform", "evalx"],
  },
];

/* Places recruiters most often hire from, for the time-zone overlap in Contact. */
export const overlapZones = [
  { label: "UAE", tz: "Asia/Dubai" },
  { label: "Romania", tz: "Europe/Bucharest" },
  { label: "Poland, Germany, Netherlands", tz: "Europe/Berlin" },
];

/* What a project write-up is called across the site. Change it here and every
   button, heading and palette group follows. */
export const writeupName = { one: "teardown", many: "teardowns", cta: "Open the teardown" };

export type Role = {
  start: string; // "Mon YYYY"
  end: string; // "Mon YYYY" or "Now"
  title: string;
  org: string;
  short: string; // label on the role tabs
  traceLabel?: string; // shorter label on the trace, for short roles
  where: string;
  kind: "Full-time" | "Internship" | "Seasonal";
  summary: string;
  highlights: string[];
  impact?: { value: string; label: string }[];
  stack: string[];
  writeup?: string; // slug of a project write-up
};

export const experience: Role[] = [
  {
    start: "Feb 2025",
    end: "Now",
    title: "AI Engineer (Backend AI & Embedded Systems)",
    org: "Blue Brand Battery",
    short: "Blue Brand",
    where: "Remote, Ploiești, Romania",
    kind: "Full-time",
    summary:
      "AI and backend engineer on a live solar and battery platform, building LLM agents and RAG over company data, plus the edge-to-cloud systems behind it.",
    highlights: [
      "Built and rolled out AI agents and internal document search to 20+ team members. The agents used LangChain and LangGraph to turn plain-English questions into SQL, generate reports, update records and flag anomalies in the company database.",
      "Built a retrieval-augmented generation (RAG) system over thousands of internal technical PDFs. Hosted Llama and Mistral locally with Ollama and used pgvector and Qdrant for vector search, keeping company data in-house.",
      "Developed production Python and FastAPI services for a residential solar and battery system. Connected Raspberry Pi controllers to cloud services over MQTT and REST, stored telemetry in PostgreSQL and TimescaleDB, and streamed live readings to operators over WebSockets.",
      "Helped build and verify STM32 failover for local energy control. In a 36-hour test with the Raspberry Pi offline, the backup controller ran the energy policy and handed control back when the Pi recovered.",
      "Used logs, protocol traces and SQL to diagnose production failures. A firmware CRC fix cut the STM32's steady-state battery-polling failures from about 80% to 0%. A separate startup fix cut controller restart time from 5–6 minutes to 15–30 seconds.",
      "Shipped ARM64 and AMD64 Docker images through Harbor for cloud and Raspberry Pi deployments, worked on release automation with Ansible and GitLab CI/CD, and built the operator control panel with Vue 3 and TypeScript.",
    ],
    impact: [
      { value: "20+", label: "team members using the AI agents and document search" },
      { value: "80% → 0%", label: "battery-polling failures after a firmware CRC fix" },
      { value: "5 min → 15 s", label: "controller restart, from 5–6 min to 15–30 s" },
    ],
    stack: [
      "Python", "LangChain", "LangGraph", "RAG", "Text-to-SQL", "Ollama", "pgvector", "Qdrant", "FastAPI", "PostgreSQL", "TimescaleDB",
      "MQTT", "WebSocket", "STM32", "Modbus RTU", "CAN", "ESP32", "Raspberry Pi 5", "Docker", "Harbor", "GitLab CI", "Ansible", "Vue 3", "TypeScript",
    ],
    writeup: "battery-platform",
  },
  {
    start: "Aug 2024",
    end: "Feb 2025",
    title: "Software Engineer (Intern/ASE)",
    org: "CodeScale",
    short: "CodeScale",
    where: "Remote, Sri Lanka",
    kind: "Full-time",
    summary: "Full-stack and cloud engineering on WheresNow, a real-time location-tracking platform with mobile, web and backend components.",
    highlights: [
      "Built backend APIs with Node.js, Express.js and NestJS, and web features with Next.js and React.",
      "Developed the WheresNow mobile app in React Native, adding Android native modules for geofencing-based real-time location tracking and in-app purchases.",
      "Integrated Firebase for authentication, real-time database sync and push notifications.",
      "Set up and owned AWS environments: EC2 and VPC networking, S3 and CloudFront, IAM, Lambda and API Gateway.",
      "Ran CI/CD deployments, monitored production and handled live incidents.",
      "Worked in an Agile team with Git and GitHub workflows.",
    ],
    stack: ["Node.js", "Express", "NestJS", "Next.js", "React", "React Native", "Firebase", "AWS", "CI/CD", "Git"],
  },
  {
    start: "Jan 2023",
    end: "Jun 2023",
    title: "Engineering Intern",
    org: "Lanka Hydraulic Institute",
    short: "Lanka Hydraulic",
    traceLabel: "LHI",
    where: "On-site, Western Province, Sri Lanka",
    kind: "Internship",
    summary: "A six-month engineering internship before I moved into software.",
    highlights: ["Used Python and Git for data analysis on the institute's engineering work."],
    stack: ["Python", "Git"],
  },
  {
    start: "Apr 2022",
    end: "Jan 2023",
    title: "Editor in Chief",
    org: "Majlis-Ul-Islam, University of Moratuwa",
    short: "Editor in Chief",
    traceLabel: "Editor",
    where: "Hybrid, Moratuwa",
    kind: "Seasonal",
    summary: "Led the student society's publications and social media for a season.",
    highlights: ["Ran the society's publications and its social media channels."],
    stack: [],
  },
];

export const certifications = [
  { name: "AI Fundamentals", issuer: "Google", year: "2026", href: "https://www.coursera.org/verify/TKUZ2J0ZQR90" },
  { name: "Supervised Machine Learning: Regression and Classification", issuer: "DeepLearning.AI", year: "2024", href: "https://www.coursera.org/verify/698D6H366G88" },
  { name: "Programming with JavaScript", issuer: "Meta", year: "2022", href: "https://www.coursera.org/verify/VDK48Q6MU3P4" },
  { name: "Introduction to Front-End Development", issuer: "Meta", year: "2022", href: "https://www.coursera.org/verify/FRWCDHLL58MT" },
  { name: "Python for Everybody Specialization", issuer: "University of Michigan", year: "2022", href: "https://www.coursera.org/verify/specialization/RGX4MUQC5A8V" },
  { name: "Google IT Support Professional Certificate", issuer: "Google", year: "2021", href: "https://www.coursera.org/verify/specialization/6RJ4EZQH7GXW" },
];

export const languages = [
  { name: "Tamil", level: "Native" },
  { name: "English", level: "C1, fluent" },
  { name: "Sinhala", level: "B1, conversational" },
];

export const education = [
  { title: "B.Sc. Engineering (Hons)", org: "University of Moratuwa", year: "2024", note: "Specialised in Remote Sensing and GIS." },
  { title: "Diploma in Comprehensive Java Development", org: "Institute of Software Engineering", year: "2024" },
  { title: "Teaching", org: "Online and in-person classes", year: "Since 2018", note: "Where I learned to explain technical work to people outside it." },
];

/* Skill groups. Names here are matched against each project's `stack` and each
   role's `stack`, so selecting one on the page shows where it was used. */
export const skillGroups: { name: string; items: string[] }[] = [
  { name: "Languages", items: ["Python", "TypeScript", "JavaScript", "Java", "C/C++", "Dart", "SQL", "Bash"] },
  {
    name: "AI engineering",
    items: [
      "RAG", "Vector embeddings", "Semantic search", "Hybrid search", "Reranking", "AI agents", "Multi-agent systems", "LangChain", "LangGraph", "LangSmith",
      "Tool calling", "MCP", "Prompt engineering", "Structured outputs", "Guardrails", "Human-in-the-loop", "LLM evaluation", "LLM-as-judge", "Text-to-SQL",
      "Vision LLMs", "Voice agents", "Computer vision", "OpenCV", "YOLOX", "ByteTrack", "LLM APIs", "Mistral", "Ollama", "Meta Muse",
    ],
  },
  {
    name: "Backend",
    items: [
      "FastAPI", "Pydantic", "SQLAlchemy", "Alembic", "REST APIs", "WebSocket", "SSE streaming", "NestJS", "Node.js",
      "Express", "Zod", "Temporal", "Kafka", "Debezium", "MQTT", "EMQX", "JWT auth", "RBAC", "Rate limiting", "Jira", "ServiceNow", "Firebase",
    ],
  },
  { name: "Data", items: ["PostgreSQL", "pgvector", "Qdrant", "Full-text search", "TimescaleDB", "MySQL", "SQLite", "Redis", "DuckDB", "Data warehousing"] },
  {
    name: "Infrastructure",
    items: [
      "Docker", "Terraform", "CI/CD", "Blue/green deploys", "GitHub Actions", "GitLab CI", "Harbor", "Ansible", "AWS", "Oracle Cloud", "Cloudflare",
      "Linux", "WireGuard", "iptables", "Caddy", "Git",
    ],
  },
  { name: "Hardware", items: ["Raspberry Pi 5", "STM32", "ESP32", "Modbus RTU", "RS485", "CAN", "Hardware-in-the-loop"] },
  { name: "Frontend", items: ["Vue 3", "React", "React Native", "Next.js", "Tailwind CSS", "Streamlit", "Flutter"] },
  { name: "Testing", items: ["pytest", "Vitest", "End-to-end tests", "Eval gates in CI", "Linting (ruff)"] },
];

export const principles = [
  {
    title: "Let the model propose, let code decide",
    body: "Models are good at reading, planning and attacking. They're bad at arithmetic and at knowing when to stop.",
    example: "In the bill extractor the model only copies values and code checks every sum. In AeroIntel the refusal happens in code, before the model is called.",
    href: "/work/bill-extractor/",
  },
  {
    title: "Measure before I claim",
    body: "A number I measured beats an adjective every time.",
    example: "Before writing the voice agent I recorded my own accent and compared two speech models. GridTwin times every safety trip with a hardware counter.",
    href: "/work/gridtwin/",
  },
  {
    title: "Debug down to the layer that's wrong",
    body: "The bug is often a layer below where the error shows up.",
    example: "When my tunnel failed, tcpdump and iptables counters showed which hop dropped the packets. At Blue Brand the answer was in baud rates, not stack traces.",
    href: "/work/cgnat/",
  },
  {
    title: "Write down what broke",
    body: "The next engineer needs the failures more than the happy path.",
    example: "My READMEs carry troubleshooting journals, design-decision logs and a limitations section.",
    href: "/work/team-ops-mcp/",
  },
];

export const now = [
  "The voice ordering agent, one verified step at a time.",
  "A small LLM proxy with budget caps and per-request cost tracking.",
  "My first contributions to other people's open-source projects.",
];
