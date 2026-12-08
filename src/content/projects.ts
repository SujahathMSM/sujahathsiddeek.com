/* --------------------------------------------------------------------------
   Project content. Every number here comes from the project's own README or
   evaluation files. Edit this file to change what the site says.
   -------------------------------------------------------------------------- */

import { newProjects } from "./projects-new";

export type Category = "ai" | "backend" | "hardware" | "infra";

export type Metric = { value: string; label: string };
export type ProjectLink = { label: string; href: string };

export type Media =
  | { kind: "image"; src: string; alt: string; width: number; height: number; caption: string; fit?: "cover" | "contain"; light?: boolean }
  | { kind: "video"; src: string; poster: string; caption: string; light?: boolean }
  | { kind: "component"; id: "mcp-terminal" | "rs485" | "distance-gate"; caption: string }
  | { kind: "diagram"; spec: DiagramSpec; title: string; caption: string; light?: boolean };

export type DiagramNode = { id: string; x: number; y: number; w: number; h: number; label: string; sub?: string; tone?: "amber" | "teal" };
export type DiagramEdge = { points: [number, number][]; label?: string; lx?: number; ly?: number; anchor?: "start" | "middle" | "end"; both?: boolean; dashed?: boolean; noArrow?: boolean; flow?: boolean };
export type DiagramSpec = {
  w: number;
  h: number;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  groups?: { x: number; y: number; w: number; h: number; label: string }[];
  boundaries?: { x: number; y1: number; y2: number; label: string }[];
  notes?: { x: number; y: number; text: string }[];
};

export type PlaygroundId = "gridtwin" | "aerointel" | "bill" | "evalx" | "mcp" | "cgnat" | "rs485" | "freightops" | "vuln" | "shipcheck" | "hrflow" | "oci" | "floortrace";

export type Project = {
  slug: string;
  title: string;
  short: string; // a few words for lists and the command palette
  pitch: string;
  when: string;
  role: string;
  context?: string;
  cats: Category[];
  metrics: Metric[];
  stack: string[];
  links: ProjectLink[];
  privateNote?: string;
  media: Media;
  extraMedia?: Media[];
  problem: string[];
  approach: string[];
  results: string[];
  pullQuote?: { text: string; source: string };
  playground?: { id: PlaygroundId; title: string; intro: string };
  diagram: DiagramSpec;
};

const coreProjects: Project[] = [
  {
    slug: "gridtwin",
    title: "GridTwin-HIL",
    short: "AI agents crash-test an energy controller",
    pitch:
      "AI agents attack a real energy controller, prove each failure with a hardware timer, fix it, and then attack their own fix.",
    when: "Nov 2026",
    role: "Solo project",
    context: "Built for the Meta Global AI Developer Hackathon, Indie track.",
    cats: ["ai", "hardware"],
    metrics: [
      { value: "4", label: "safety bugs found, measured and fixed on hardware" },
      { value: "31/31", label: "verification checks passed" },
      { value: "123.4 ms", label: "worst-case trip of the final controller, against a 500 ms limit" },
    ],
    stack: ["Python", "Multi-agent systems", "Meta Muse", "STM32", "Raspberry Pi 5", "Modbus RTU", "GitHub Actions"],
    links: [
      { label: "Code on GitHub", href: "https://github.com/SujahathMSM/gridtwin" },
      { label: "Watch the 3-minute demo", href: "https://youtu.be/pywOyFn6CGQ" },
    ],
    media: {
      kind: "image",
      src: "/media/gridtwin-bench.webp",
      alt: "The GridTwin bench: an STM32 Nucleo board wired to a Raspberry Pi 5, with a breadboard and the trip LED.",
      width: 1280,
      height: 720,
      caption: "The real bench. A Nucleo-G491RE plays the battery, a Raspberry Pi 5 runs the controller under test, and the LED is the trip line.",
    },
    problem: [
      "Every home battery and solar inverter is run by a controller that must cut power the moment something goes wrong. Testing that is the hard part. You can't over-charge a real 48 V lithium bank to see if the code reacts in time, and professional hardware-in-the-loop rigs cost tens of thousands of dollars.",
      "So small energy teams test against mocks, and find the timing bugs in the field.",
    ],
    approach: [
      "A $20 STM32 Nucleo-G491RE pretends to be the battery, inverter and grid. It answers Modbus RTU like a real BMS, so the controller under test is the code you would ship, running on a real Raspberry Pi 5.",
      "Three Meta Muse agents run the campaign. The attacker reads the code and designs fault scenarios. The judge (Muse Spark Open, open weights) reproduces each failure, runs a control and minimises it. The fixer patches the controller, and the judge reviews the patch before it reaches the Pi.",
      "The trip line is a physical wire. The Pi raises a GPIO pin and the STM32 timestamps the edge in an interrupt with a 1 MHz counter. The AI decides what to test and how to fix it. The microcontroller decides whether it passed.",
      "The rule is enforced in code, not in prompts: a finding is refused unless the agent's own hardware runs include a measured failure. A plain Python orchestrator deploys each approved patch and replays every earlier failure. Anything that fails is rolled back.",
    ],
    results: [
      "5 rounds, 68 hardware runs, 14 measured failures and 4 fixes, each accepted on the first attempt. 31 of 31 verification checks passed, 70 minutes end to end.",
      "Round 2: the attacker didn't trust the fixer's own code comment. At 500 ms polling, with no faults at all, it measured a 503.4 ms trip against a 500 ms deadline. The judge reproduced it independently.",
      "Round 4: the round 3 fix tripped on a single lost reply, so ordinary line noise at 1% loss would shut a site down. The final controller has no nuisance trips and a worst-case trip of 123.4 ms.",
      "An outside review then found the trip line wasn't fail-safe. After a new fail-safe interlock, the judge approved five patches with a heartbeat watchdog bug, and a hidden freeze check rejected all five. That round is recorded as open.",
    ],
    pullQuote: { text: "A convincing review is not a measurement.", source: "From the GridTwin README" },
    playground: {
      id: "gridtwin",
      title: "Replay the campaign",
      intro:
        "Pick a round, choose the controller before or after the fix, and inject the fault. The timings are the measured results from the real bench; the traces are a simulation of it.",
    },
    diagram: {
      w: 760,
      h: 290,
      groups: [{ x: 24, y: 30, w: 212, h: 238, label: "Agents" }],
      nodes: [
        { id: "a", x: 40, y: 44, w: 180, h: 52, label: "Attacker", sub: "Muse Spark" },
        { id: "j", x: 40, y: 124, w: 180, h: 52, label: "Judge", sub: "Muse Spark Open" },
        { id: "f", x: 40, y: 204, w: 180, h: 52, label: "Fixer", sub: "Muse Spark" },
        { id: "o", x: 300, y: 124, w: 160, h: 52, label: "Orchestrator", sub: "Python" },
        { id: "pi", x: 540, y: 48, w: 196, h: 60, label: "Raspberry Pi 5", sub: "controller under test", tone: "teal" },
        { id: "st", x: 540, y: 192, w: 196, h: 60, label: "STM32 Nucleo", sub: "battery emulator, µs timer", tone: "amber" },
      ],
      edges: [
        { points: [[130, 96], [130, 124]], label: "finding", lx: 140, ly: 114, anchor: "start" },
        { points: [[130, 176], [130, 204]], label: "verdict", lx: 140, ly: 194, anchor: "start" },
        { points: [[236, 150], [300, 150]], both: true, label: "tools", lx: 268, ly: 140 },
        { points: [[460, 140], [500, 140], [500, 78], [540, 78]], label: "SSH deploy", lx: 492, ly: 106, anchor: "end", flow: true },
        { points: [[460, 160], [500, 160], [500, 222], [540, 222]], label: "USB serial", lx: 492, ly: 200, anchor: "end", flow: true },
        { points: [[600, 108], [600, 192]], both: true, label: "Modbus RTU", lx: 592, ly: 154, anchor: "end", flow: true },
        { points: [[690, 108], [690, 192]], dashed: true, label: "trip wire", lx: 698, ly: 154, anchor: "start" },
      ],
    },
  },
  {
    slug: "aerointel",
    title: "AeroIntel",
    short: "RAG that refuses by design",
    pitch:
      "A RAG system for aircraft maintenance that answers only from the manual, and refuses in code when the manual doesn't cover the question.",
    when: "Oct to Nov 2026",
    role: "Solo project",
    cats: ["ai", "backend"],
    metrics: [
      { value: "1.000", label: "recall@5 on 35 answerable questions" },
      { value: "0 of 24", label: "numeric answers with a figure missing from the cited page" },
      { value: "17/17", label: "must-not-answer questions caught after the distance gate" },
    ],
    stack: ["Python", "FastAPI", "PostgreSQL", "pgvector", "Redis", "Ollama", "SQLAlchemy", "Docker", "GitHub Actions"],
    links: [{ label: "Code on GitHub", href: "https://github.com/SujahathMSM/aerointel" }],
    media: {
      kind: "component",
      id: "distance-gate",
      caption: "Real distances from the README: the weld question passes the 0.48 gate, and its answer chunk is read because it sits inside the 0.52 reading limit.",
    },
    problem: [
      "A maintenance assistant that invents a torque value or a wire gauge is dangerous. The model has to answer from the manual, cite the page, and say so when the manual doesn't cover the question.",
    ],
    approach: [
      "Built stage by stage. Each stage had to pass its own verify script before the next one started.",
      "Refusal is structural. The model only sees numbered passages from the database, and if the closest chunk is further than 0.48 it is never called.",
      "Hybrid retrieval: Postgres full-text search and pgvector merged with Reciprocal Rank Fusion, then re-ranked by a cross-encoder. Answers must carry [n] citations, and code checks every figure against the cited passage.",
      "A FastAPI service with async SQLAlchemy and Alembic, Redis token-bucket rate limiting in an atomic Lua script, JWT scopes, idempotency keys, SSE streaming, and timeouts, retries and a circuit breaker around the local Ollama model. Docker and CI.",
    ],
    results: [
      "Measured on FAA AC 43.13-1B: 756 pages, 1,749 chunks, 35 questions that should be answered and 32 that must not be.",
      "The right page was in the top 5 for every answerable question (recall@5 1.000, MRR 0.859).",
      "15 of the 32 must-not-answer questions were refused before any model call. The answer check caught the other 17 of 17.",
      "0 of 24 answers with numbers contained a figure missing from the cited passage.",
      "The hard finding: 12 near-topic questions sit closer to the manual than many correct answers (distance 0.33 to 0.47), so no distance threshold can separate them. They are caught by reading the passages instead.",
    ],
    playground: {
      id: "aerointel",
      title: "Move the refusal gate",
      intro:
        "Drag the distance gate and watch what each kind of question does. The distances are the real examples from AeroIntel's evaluation.",
    },
    diagram: {
      w: 760,
      h: 260,
      nodes: [
        { id: "q", x: 16, y: 96, w: 104, h: 56, label: "Question" },
        { id: "s", x: 146, y: 96, w: 150, h: 56, label: "Hybrid search", sub: "FTS + pgvector, RRF" },
        { id: "g", x: 322, y: 96, w: 118, h: 56, label: "Distance gate", sub: "max 0.48", tone: "amber" },
        { id: "l", x: 466, y: 96, w: 128, h: 56, label: "LLM", sub: "numbered passages" },
        { id: "c", x: 618, y: 96, w: 128, h: 56, label: "Answer checks", sub: "figures, citations" },
        { id: "r", x: 322, y: 196, w: 118, h: 48, label: "Refuse", sub: "no model call" },
        { id: "a", x: 618, y: 196, w: 128, h: 48, label: "Cited answer", tone: "teal" },
      ],
      edges: [
        { points: [[120, 124], [146, 124]], flow: true },
        { points: [[296, 124], [322, 124]], flow: true },
        { points: [[440, 124], [466, 124]], flow: true },
        { points: [[594, 124], [618, 124]], flow: true },
        { points: [[381, 152], [381, 196]], label: "too far", lx: 389, ly: 178, anchor: "start" },
        { points: [[682, 152], [682, 196]], label: "pass", lx: 690, ly: 178, anchor: "start", flow: true },
      ],
    },
  },
  {
    slug: "bill-extractor",
    title: "Energy Bill Extractor",
    short: "The model reads, code checks",
    pitch:
      "Upload an electricity bill as a PDF or a phone photo and get checked JSON back. The vision model only reads. Plain code does the maths.",
    when: "Oct 2026",
    role: "Solo project",
    cats: ["ai", "backend"],
    metrics: [
      { value: "97.5%", label: "field accuracy on damaged phone photos" },
      { value: "36/36", label: "bills with a planted error caught" },
      { value: "$0.013", label: "per bill, about 2.6 s each" },
    ],
    stack: ["Python", "FastAPI", "Pydantic", "Vision LLMs", "Ollama", "Docker", "GitHub Actions"],
    links: [{ label: "Code on GitHub", href: "https://github.com/SujahathMSM/energy-bill-extractor" }],
    media: {
      kind: "image",
      src: "/media/bill-extract.webp",
      alt: "Energy Bill Extractor: a phone photo of a synthetic bill on the left, the extracted and checked fields on the right.",
      width: 1800,
      height: 875,
      caption: "A phone photo of a synthetic bill, read into fields. The MPAN check digit and every sum are verified by code.",
      light: true,
    },
    extraMedia: [
      {
        kind: "image",
        src: "/media/bill-review.webp",
        alt: "A bill with swapped meter readings, flagged for review with the affected fields highlighted.",
        width: 1400,
        height: 1271,
        caption: "A planted error: swapped meter readings are flagged and the fields are highlighted.",
        light: true,
      },
    ],
    problem: [
      "Switching energy supplier means copying a supply number, tariff, unit rates and usage off an old bill. A model can read the bill, but one misread digit quietly mis-prices a customer.",
    ],
    approach: [
      "The model copies each field exactly as printed, or null if it isn't there. It never does arithmetic.",
      "Code does the rest: unit conversion, reconciling charges, meter readings and totals, and the MPAN check digit. Eleven checks in all. Any failure sets needs_review and names the fields a person should look at.",
      "A strict Pydantic schema with one repair attempt, retries with backoff, and input guards. The file type comes from its bytes, damaged PDFs and decompression bombs are rejected, and bill contents never reach the logs.",
      "The model provider is one environment variable: Claude, any OpenAI-compatible API, or a local model through Ollama.",
    ],
    results: [
      "Claude Sonnet 5.5: 100% field accuracy on clean PDFs, scans and photos, and 97.5% across 96 photos from clean to severely damaged. About 2.6 s and $0.013 per bill.",
      "Haiku 5.5 caught 36 of 36 bills with a planted error, at about $0.0008 per bill.",
      "A local Qwen2.5-VL 3B reached 88.4% at no cost, which shows where the line is.",
      "What the checks miss: a misread name or an omitted optional field. 67% of the models' own errors were flagged, with no false alarms.",
      "More than 200 tests that run without a network. Evaluated on synthetic bills only, because real bills are personal data.",
    ],
    playground: {
      id: "bill",
      title: "Plant an error",
      intro:
        "These are the fields a model read from one of the project's synthetic bills. Edit any value, or plant one of the errors from the evaluation, and the checks re-run in your browser, including the real MPAN check-digit algorithm.",
    },
    diagram: {
      w: 800,
      h: 210,
      nodes: [
        { id: "i", x: 16, y: 104, w: 104, h: 56, label: "PDF or photo" },
        { id: "p", x: 136, y: 104, w: 118, h: 56, label: "Preprocess", sub: "sniff, rotate" },
        { id: "m", x: 270, y: 104, w: 118, h: 56, label: "Vision model", sub: "reads only", tone: "amber" },
        { id: "s", x: 404, y: 104, w: 110, h: 56, label: "Schema", sub: "Pydantic" },
        { id: "c", x: 530, y: 104, w: 118, h: 56, label: "11 checks", sub: "code does maths", tone: "teal" },
        { id: "o", x: 664, y: 104, w: 120, h: 56, label: "JSON", sub: "needs_review" },
      ],
      edges: [
        { points: [[120, 132], [136, 132]], flow: true },
        { points: [[254, 132], [270, 132]], flow: true },
        { points: [[388, 132], [404, 132]], flow: true },
        { points: [[514, 132], [530, 132]], flow: true },
        { points: [[648, 132], [664, 132]], flow: true },
        { points: [[459, 104], [459, 62], [329, 62], [329, 104]], dashed: true, label: "repair once", lx: 394, ly: 52 },
      ],
    },
  },
  {
    slug: "evalx",
    title: "evalX",
    short: "pytest for AI behaviour",
    pitch:
      "pytest for AI behaviour: golden datasets, code checks and an LLM judge, with a CI gate that fails if any single case gets worse.",
    when: "Nov 2026",
    role: "Solo project, published on PyPI",
    cats: ["ai"],
    metrics: [
      { value: "296", label: "tests, CI green on every push" },
      { value: "67", label: "cases graded on AeroIntel, mean 0.737" },
      { value: "31/32", label: "AeroIntel refusals graded correct" },
    ],
    stack: ["Python", "LLM evaluation", "DuckDB", "Pydantic", "Streamlit", "GitHub Actions"],
    links: [
      { label: "Code on GitHub", href: "https://github.com/SujahathMSM/evalX" },
      { label: "PyPI package", href: "https://pypi.org/project/evalx-gate/" },
    ],
    media: {
      kind: "image",
      src: "/media/evalx-dashboard.webp",
      alt: "The evalX dashboard showing a run of 67 cases with a mean score of 0.737 and a per-case score chart.",
      width: 1900,
      height: 696,
      caption: "evalX grading AeroIntel: 67 cases, mean 0.737, every case drillable.",
      light: true,
    },
    extraMedia: [
      {
        kind: "image",
        src: "/media/evalx-drilldown.webp",
        alt: "evalX case drill-down showing a question, the app's answer, and per-check scores.",
        width: 1900,
        height: 753,
        caption: "Case drill-down: the question, the answer, each check and the judge's reasoning.",
        light: true,
      },
    ],
    problem: [
      "LLM apps regress quietly. A prompt change can raise the average score while one important case breaks, and nobody notices until a user does.",
    ],
    approach: [
      "Golden datasets in YAML. Each case has weighted code checks (exact match, regex, numeric, JSON schema and more) and an optional rubric for an LLM judge.",
      "The judge has bias guards. Each answer is scored alone, the system prompt penalises fluff, and verdicts must validate as JSON. A bad verdict is retried once, then raised. evalX never invents a score.",
      "Every run is saved to one DuckDB file in your repo. No account, no cloud, no telemetry.",
      "Pin a trusted run as the baseline and CI fails if any single case drops past the threshold, even when the mean improves. Crashing cases score 0, and an error-rate gate runs before the score gates.",
    ],
    results: [
      "Published on PyPI as evalx-gate.",
      "Graded AeroIntel across 67 cases: mean 0.737, with 31 of 32 refusals correct. One case scored 0 on the code checks and was rescued by the judge.",
      "296 tests including end-to-end, ruff clean, CI green.",
    ],
    playground: {
      id: "evalx",
      title: "Try to sneak a regression past the gate",
      intro:
        "A candidate prompt raises the average score. Adjust the cases and the threshold and see when the per-case gate blocks it. The cases are illustrative; the gate logic is evalX's.",
    },
    diagram: {
      w: 760,
      h: 260,
      nodes: [
        { id: "d", x: 16, y: 100, w: 124, h: 56, label: "Golden set", sub: "YAML cases" },
        { id: "r", x: 170, y: 100, w: 124, h: 56, label: "evalx run" },
        { id: "a", x: 170, y: 196, w: 124, h: 48, label: "Your LLM app" },
        { id: "s", x: 324, y: 100, w: 140, h: 56, label: "Code checks", sub: "+ LLM judge", tone: "amber" },
        { id: "db", x: 494, y: 100, w: 118, h: 56, label: "DuckDB", sub: "every run" },
        { id: "ui", x: 494, y: 196, w: 118, h: 48, label: "Dashboard" },
        { id: "g", x: 642, y: 100, w: 104, h: 56, label: "CI gate", sub: "per case", tone: "teal" },
      ],
      edges: [
        { points: [[140, 128], [170, 128]], flow: true },
        { points: [[232, 156], [232, 196]], both: true, label: "answers", lx: 240, ly: 180, anchor: "start" },
        { points: [[294, 128], [324, 128]], flow: true },
        { points: [[464, 128], [494, 128]], flow: true },
        { points: [[553, 156], [553, 196]] },
        { points: [[612, 128], [642, 128]], label: "vs baseline", lx: 627, ly: 88, flow: true },
      ],
    },
  },
  {
    slug: "team-ops-mcp",
    title: "Team Ops MCP",
    short: "Safe tool access for AI agents",
    pitch:
      "An MCP server that lets AI coding assistants search incidents and work with GitHub, behind authentication, roles and a full audit log.",
    when: "Nov 2026",
    role: "Solo project",
    cats: ["ai", "backend", "infra"],
    metrics: [
      { value: "12×", label: "more model context from PR listings than from incident search" },
      { value: "28", label: "tests, plus an end-to-end smoke test in CI" },
      { value: "3", label: "roles, checked inside every tool so denials are audited" },
    ],
    stack: ["Python", "MCP", "PostgreSQL", "Docker", "RBAC", "GitHub Actions", "pytest"],
    links: [{ label: "Code on GitHub", href: "https://github.com/SujahathMSM/teams-ops-mcp" }],
    media: {
      kind: "component",
      id: "mcp-terminal",
      caption: "Replayed from the README demo: real prompts in Claude Code, connected as a viewer.",
    },
    problem: [
      "Giving AI assistants access to internal tools is easy. Doing it safely needs identity, least privilege and a record of every call.",
    ],
    approach: [
      "Tools over Streamable HTTP: incident and runbook search (Postgres full-text search with a weighted tsvector and a GIN index), open PRs, issue summaries, and creating issues.",
      "Random 256-bit Bearer tokens, stored only as SHA-256 hashes. Roles are viewer, editor and admin, checked inside each tool so that denials are audited too.",
      "Every call is logged to Postgres with secrets redacted, its latency and an estimated token count. An admin-only /usage endpoint summarises it.",
      "Pure ASGI auth middleware, because Starlette's BaseHTTPMiddleware buffers responses and breaks streaming. Full-text search instead of a vector database, because incident lookups are dominated by exact terms like error codes.",
    ],
    results: [
      "Tested with real prompts in Claude Code: incident search, GitHub reads, and a write correctly denied for a viewer.",
      "The token estimate showed that the PR-listing tool adds about 12 times more context than incident search, which shows where to trim payloads.",
      "Agent-security finding: after the server denied create_issue, the assistant offered to create the issue with the developer's own gh CLI. Server-side RBAC is necessary but not sufficient.",
      "28 tests plus an end-to-end smoke test in GitHub Actions. Runs as a non-root container.",
    ],
    playground: {
      id: "mcp",
      title: "Call a tool as someone else",
      intro:
        "Pick a user and a tool. The server checks the token, then the role, and writes every call to the audit log, denied ones included. Responses and latencies are the ones recorded in the README.",
    },
    diagram: {
      w: 760,
      h: 280,
      nodes: [
        { id: "c", x: 16, y: 110, w: 128, h: 56, label: "AI client", sub: "Claude Code" },
        { id: "a", x: 172, y: 110, w: 128, h: 56, label: "Bearer auth", sub: "SHA-256 lookup" },
        { id: "m", x: 328, y: 110, w: 120, h: 56, label: "MCP tools", sub: "audited" },
        { id: "r", x: 476, y: 110, w: 104, h: 56, label: "RBAC", sub: "role check", tone: "amber" },
        { id: "g", x: 608, y: 40, w: 136, h: 52, label: "GitHub API" },
        { id: "i", x: 608, y: 184, w: 136, h: 52, label: "Incidents", sub: "Postgres FTS" },
        { id: "l", x: 328, y: 212, w: 120, h: 52, label: "Audit log", sub: "secrets redacted", tone: "teal" },
        { id: "u", x: 172, y: 212, w: 128, h: 52, label: "/usage", sub: "admin only" },
      ],
      edges: [
        { points: [[144, 138], [172, 138]], flow: true },
        { points: [[300, 138], [328, 138]], flow: true },
        { points: [[448, 138], [476, 138]], flow: true },
        { points: [[580, 128], [594, 128], [594, 66], [608, 66]], flow: true },
        { points: [[580, 148], [594, 148], [594, 210], [608, 210]], flow: true },
        { points: [[388, 166], [388, 212]], label: "every call", lx: 396, ly: 194, anchor: "start" },
        { points: [[328, 238], [300, 238]] },
      ],
    },
  },
  {
    slug: "battery-platform",
    title: "Battery energy platform",
    short: "Production work at Blue Brand",
    pitch:
      "The production backend and edge controller for a home battery system: an inverter, a smart meter and a BMS on one Raspberry Pi 5.",
    when: "Feb 2025 to now",
    role: "Software Engineer, Blue Brand",
    context: "Company work. The code is private.",
    cats: ["backend", "hardware", "infra"],
    metrics: [
      { value: "80% to 0%", label: "device polling failures after debugging the link" },
      { value: "3", label: "devices on Modbus RTU: inverter, meter and BMS" },
      { value: "16", label: "BMS modules in the docs, against one polled in code, found in review" },
    ],
    stack: ["Python", "FastAPI", "PostgreSQL", "TimescaleDB", "MQTT", "Modbus RTU", "Raspberry Pi 5", "Docker", "GitLab CI", "Vue 3", "TypeScript"],
    links: [],
    privateNote: "Company work, code is private",
    media: {
      kind: "component",
      id: "rs485",
      caption: "The wiring finding: the meter and the BMS can't share one RS485 bus.",
    },
    problem: [
      "A home battery system has three devices that each speak their own dialect of Modbus: a Deye inverter, a DTSU666 smart meter and a JK BMS. The platform has to read them reliably, control the battery safely and report to the cloud.",
    ],
    approach: [
      "FastAPI services in production, with PostgreSQL and TimescaleDB for telemetry, MQTT, Docker and GitLab CI/CD.",
      "A Python controller on a Raspberry Pi 5 talks Modbus RTU over RS485 to all three devices and runs the control loop.",
      "REST, WebSocket and MQTT integrations with retry and fallback, and a control-panel dashboard in Vue 3, TypeScript and Tailwind.",
    ],
    results: [
      "Debugging the device link cut polling failures from about 80% to 0%.",
      "A pre-deployment architecture review found that the control loop's verify step was never wired into execution, and that the code polled one BMS while the docs described 16 modules.",
      "Hardware testing showed the meter is fixed at 9600 baud while the BMS speaks a custom protocol at 115200, so the two can't share one RS485 bus. That changed the wiring design.",
    ],
    playground: {
      id: "rs485",
      title: "Wire the bus",
      intro:
        "Try putting the meter and the BMS on one RS485 bus, then split them. The baud rates are the ones measured on the hardware.",
    },
    diagram: {
      w: 760,
      h: 300,
      nodes: [
        { id: "cl", x: 16, y: 40, w: 170, h: 60, label: "Cloud backend", sub: "FastAPI, TimescaleDB" },
        { id: "ui", x: 16, y: 196, w: 170, h: 56, label: "Dashboard", sub: "Vue 3, TypeScript" },
        { id: "pi", x: 290, y: 110, w: 170, h: 64, label: "Raspberry Pi 5", sub: "edge controller", tone: "teal" },
        { id: "inv", x: 574, y: 24, w: 170, h: 52, label: "Deye inverter" },
        { id: "m", x: 574, y: 116, w: 170, h: 52, label: "DTSU666 meter", sub: "fixed 9600 baud" },
        { id: "b", x: 574, y: 208, w: 170, h: 52, label: "JK BMS", sub: "custom, 115200 baud", tone: "amber" },
      ],
      edges: [
        { points: [[290, 130], [238, 130], [238, 70], [186, 70]], label: "MQTT", lx: 246, ly: 104, anchor: "start", flow: true },
        { points: [[101, 196], [101, 100]], both: true, label: "REST, WebSocket", lx: 109, ly: 152, anchor: "start" },
        { points: [[460, 142], [520, 142]], noArrow: true },
        { points: [[520, 50], [520, 234]], noArrow: true },
        { points: [[520, 50], [574, 50]], flow: true },
        { points: [[520, 142], [574, 142]], flow: true },
        { points: [[520, 234], [574, 234]], flow: true },
      ],
      notes: [{ x: 520, y: 284, text: "RS485, Modbus RTU" }],
    },
  },
  {
    slug: "cgnat",
    title: "A public IP behind CGNAT",
    short: "WireGuard through carrier-grade NAT",
    pitch:
      "My ISP blocks every inbound connection. A hand-built WireGuard tunnel to a free Oracle Cloud VM now serves HTTPS from my home server.",
    when: "Nov 2026",
    role: "Solo project",
    cats: ["infra"],
    metrics: [
      { value: "Rs 0", label: "a month, instead of about Rs 18,400 for a static IP" },
      { value: "25 s", label: "keepalive that holds the CGNAT mapping open" },
      { value: "8", label: "write-ups, including a troubleshooting journal with real output" },
    ],
    stack: ["Linux", "WireGuard", "iptables", "Oracle Cloud", "Caddy", "Bash"],
    links: [
      { label: "Code on GitHub", href: "https://github.com/SujahathMSM/cgnat-bypass-wireguard-oracle" },
      {
        label: "Troubleshooting journal",
        href: "https://github.com/SujahathMSM/cgnat-bypass-wireguard-oracle/blob/HEAD/docs/06-troubleshooting-journal.md",
      },
    ],
    media: {
      kind: "video",
      src: "/media/cgnat-explainer.mp4",
      poster: "/media/cgnat-explainer-poster.webp",
      caption: "The 50-second explainer from the repo: one HTTPS request, hop by hop.",
      light: true,
    },
    problem: [
      "My home connection sits behind carrier-grade NAT, so nothing on the internet can reach my home server and router port forwarding does nothing. A static IP from the ISP costs about Rs 18,400 a month.",
    ],
    approach: [
      "The home server dials out to an Oracle Cloud Always Free VM over a hand-configured WireGuard tunnel, with a keepalive every 25 seconds to hold the CGNAT mapping open. No Tailscale, on purpose: I wanted to understand the layer underneath.",
      "On the VM, iptables DNAT sends public ports 80 and 443 down the tunnel, and MASQUERADE makes the replies come back the same way.",
      "Caddy on the home server gets Let's Encrypt certificates for a free DuckDNS domain. The setup and verify scripts are shellcheck-clean and never print private keys.",
    ],
    results: [
      "HTTPS from my home machine with a valid certificate, and the setup survives reboots.",
      "A troubleshooting journal with real command output for every failure: a missing UDP 51820 rule, NAT rules that weren't loaded, and a DuckDNS token spotted in a screenshot and rotated before publishing.",
      "What I learned: CGNAT only blocks inbound connections, cloud VMs have two firewalls, DNAT alone isn't enough, and a config file isn't the running config.",
    ],
    playground: {
      id: "cgnat",
      title: "Send a request through the tunnel",
      intro:
        "Step one HTTPS request from a browser to my home server and watch the headers change at each hop. Then turn the tunnel or the keepalive off.",
    },
    diagram: {
      w: 760,
      h: 260,
      nodes: [
        { id: "b", x: 16, y: 60, w: 120, h: 52, label: "Browser" },
        { id: "d", x: 16, y: 172, w: 120, h: 52, label: "DuckDNS" },
        { id: "v", x: 196, y: 60, w: 180, h: 64, label: "Oracle VM", sub: "public IP, DNAT", tone: "amber" },
        { id: "h", x: 560, y: 60, w: 184, h: 64, label: "Home server", sub: "Caddy, Let's Encrypt", tone: "teal" },
      ],
      edges: [
        { points: [[76, 112], [76, 172]], label: "lookup", lx: 84, ly: 146, anchor: "start" },
        { points: [[136, 86], [196, 86]], label: "443", lx: 166, ly: 76, flow: true },
        { points: [[376, 82], [560, 82]], both: true, label: "WireGuard tunnel", lx: 468, ly: 72, flow: true },
        { points: [[560, 104], [376, 104]], dashed: true, label: "dials out, keepalive 25 s", lx: 468, ly: 126 },
      ],
      boundaries: [{ x: 500, y1: 24, y2: 236, label: "ISP CGNAT" }],
    },
  },
];

const bySlug = Object.fromEntries([...coreProjects, ...Object.values(newProjects)].map((p) => [p.slug, p]));

/* Site order: the strongest work first. */
export const projects: Project[] = [
  "gridtwin", "aerointel", "vuln-triage", "freightops", "shipcheck", "bill-extractor", "evalx",
  "team-ops-mcp", "hrflow-cdc", "battery-platform", "floortrace", "oci-deploy-kit", "cgnat",
].map((slug) => bySlug[slug]);

/* Order shown when a recruiter picks a role in "What are you hiring for?":
   the most relevant project first. Projects not listed fall back to site order. */
export const focusOrder: Record<Category, string[]> = {
  ai: ["aerointel", "vuln-triage", "freightops", "gridtwin", "shipcheck", "bill-extractor", "evalx", "team-ops-mcp", "floortrace"],
  backend: ["battery-platform", "hrflow-cdc", "freightops", "aerointel", "vuln-triage", "team-ops-mcp", "bill-extractor", "floortrace"],
  hardware: ["gridtwin", "battery-platform"],
  infra: ["oci-deploy-kit", "cgnat", "battery-platform", "team-ops-mcp"],
};

export const moreProjects = [
  {
    title: "Voice Ordering Agent",
    status: "In progress",
    text: "A restaurant voice agent that answers menu questions, builds the order with tool calls and sends it to a kitchen screen. I tested speech recognition on my own accent first: Voxtral 13.25% word error rate against 34.37% for faster-whisper.",
    href: "https://github.com/SujahathMSM/voice-order-agent",
  },
  {
    title: "NexusHunt AI",
    text: "A job-search agent with a FastAPI backend and a Next.js front end. It parses CVs, scores job descriptions and tailors CVs and cover letters with fact-locking.",
    href: "https://github.com/SujahathMSM/ai-job-hunter-agent",
  },
  {
    title: "Pipe Offset Pro",
    status: "Heading to Google Play",
    text: "An offline Android calculator for pipefitters, built in Flutter: offsets, rolling offsets, ASME take-outs and miter cuts.",
    privateLabel: "Private repo",
  },
  {
    title: "EDGEOPS AI",
    status: "In progress",
    text: "An AI operations platform that never gives the agent a shell. Every action is a typed tool with a schema, an exact target scope and a risk level; a deterministic policy engine blocks anything risky before it runs, and every attempt is audited. Stage 1 is built, with 27 unit tests.",
    href: "https://github.com/SujahathMSM/EDGEOPS_AI",
  },
  {
    title: "Building LLMs From Scratch",
    text: "My study repo on how language models are built.",
    href: "https://github.com/SujahathMSM/Building-LLMs-From-Scratch",
  },
] as const;

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
