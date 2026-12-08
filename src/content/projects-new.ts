/* --------------------------------------------------------------------------
   Projects added in December 2026. Every number comes from the project's own
   README or evaluation files on GitHub.
   -------------------------------------------------------------------------- */

import type { DiagramEdge, DiagramNode, DiagramSpec, Project } from "./projects";

type Step = { label: string; sub?: string; tone?: "amber" | "teal" };

/** A left-to-right pipeline: evenly spaced boxes with flowing arrows,
    optional dashed loops above or below, and side boxes hanging under a step. */
function lane(
  steps: Step[],
  opts: {
    loops?: { from: number; to: number; label: string; below?: boolean }[];
    under?: { at: number; label: string; sub?: string; tone?: "amber" | "teal"; edge?: string }[];
  } = {},
): DiagramSpec {
  const W = 800, pad = 16, gap = 18, h = 56;
  const y = opts.loops?.some((l) => !l.below) ? 72 : 28;
  const w = (W - 2 * pad - gap * (steps.length - 1)) / steps.length;
  const x = (i: number) => pad + i * (w + gap);
  const cx = (i: number) => x(i) + w / 2;
  const nodes: DiagramNode[] = steps.map((s, i) => ({ id: `n${i}`, x: x(i), y, w, h, ...s }));
  const edges: DiagramEdge[] = steps.slice(1).map((_, i) => ({ points: [[x(i) + w, y + h / 2], [x(i + 1), y + h / 2]], flow: true }));
  (opts.loops ?? []).forEach((l) => {
    const yy = l.below ? y + h + 34 : y - 34;
    const y0 = l.below ? y + h : y;
    edges.push({ points: [[cx(l.from), y0], [cx(l.from), yy], [cx(l.to), yy], [cx(l.to), y0]], dashed: true, label: l.label, lx: (cx(l.from) + cx(l.to)) / 2, ly: l.below ? yy + 16 : yy - 10 });
  });
  const uy = y + h + 52;
  (opts.under ?? []).forEach((u, k) => {
    nodes.push({ id: `u${k}`, x: x(u.at), y: uy, w, h: 48, label: u.label, sub: u.sub, tone: u.tone });
    edges.push({ points: [[cx(u.at), y + h], [cx(u.at), uy]], dashed: true, both: true, label: u.edge, lx: cx(u.at) + 6, ly: y + h + 30, anchor: "start" });
  });
  return { w: W, h: opts.under?.length ? uy + 64 : opts.loops?.some((l) => l.below) ? y + h + 64 : y + h + 24, nodes, edges };
}

const shipcheckDiagram = lane(
  [
    { label: "Ingest", sub: "git, pytest, secrets" },
    { label: "3 specialists", sub: "in parallel", tone: "amber" },
    { label: "Critic", sub: "tool calls", tone: "amber" },
    { label: "Verdict", sub: "rules decide", tone: "teal" },
    { label: "Human gate", sub: "interrupt()" },
    { label: "Ship / no-ship" },
  ],
  { under: [{ at: 2, label: "Repo", sub: "read-only tools", edge: "max 6 steps" }, { at: 4, label: "Postgres", sub: "checkpoint" }] },
);

const vulnDiagram = lane(
  [
    { label: "Findings", sub: "Qualys" },
    { label: "Context", sub: "CMDB, NVD, KEV" },
    { label: "Score", sub: "code decides", tone: "teal" },
    { label: "Draft", sub: "Mistral + guards", tone: "amber" },
    { label: "Approve", sub: "RBAC, four-eyes" },
    { label: "Jira + audit", sub: "deduplicated" },
  ],
  { under: [{ at: 3, label: "Template", sub: "fallback", edge: "retry once" }, { at: 4, label: "SQLite", sub: "checkpoint" }] },
);

const freightDiagram = lane(
  [
    { label: "Invoice text" },
    { label: "Extract", sub: "LLM + schema", tone: "amber" },
    { label: "Checks", sub: "code decides", tone: "teal" },
    { label: "Review", sub: "signal, 24 h SLA" },
    { label: "Customer rules", sub: "merge, rename" },
    { label: "Post", sub: "durable timer" },
  ],
  { loops: [{ from: 2, to: 4, label: "no findings: auto-approve" }], under: [{ at: 3, label: "Memory", sub: "operator aliases" }, { at: 1, label: "Person reads it", sub: "after one repair", edge: "fails twice" }] },
);

const hrflowDiagram = lane(
  [
    { label: "MySQL", sub: "row binlog" },
    { label: "Debezium", sub: "Kafka Connect" },
    { label: "Kafka", sub: "topic per table" },
    { label: "Consumer", sub: "async, aiokafka", tone: "amber" },
    { label: "Raw events", sub: "idempotent" },
    { label: "Marts", sub: "SCD Type 2", tone: "teal" },
  ],
  { under: [{ at: 3, label: "Dead letters", sub: "bytes + reason" }, { at: 5, label: "/ask", sub: "guarded SQL", tone: "amber" }] },
);

const ociDiagram = lane(
  [
    { label: "git push" },
    { label: "Build", sub: "GitHub Actions" },
    { label: "GHCR", sub: "tag = commit" },
    { label: "deploy-app", sub: "idle slot, SSH" },
    { label: "Health check", sub: "/healthz", tone: "teal" },
    { label: "Caddy", sub: "HTTPS switch", tone: "amber" },
  ],
  { under: [{ at: 4, label: "Old release", sub: "keeps serving", edge: "fails" }, { at: 0, label: "Terraform", sub: "once, + cloud-init" }] },
);

const floorDiagram = lane(
  [
    { label: "Camera", sub: "RTSP" },
    { label: "OpenCV", sub: "newest frame" },
    { label: "YOLOX", sub: "+ ByteTrack", tone: "amber" },
    { label: "Homography", sub: "foot to floor", tone: "teal" },
    { label: "FastAPI", sub: "one snapshot" },
    { label: "Browser", sub: "camera + map" },
  ],
  { loops: [{ from: 5, to: 4, label: "ack each update", below: true }] },
);

export const newProjects: Record<string, Project> = {
  "vuln-triage": {
    slug: "vuln-triage",
    title: "Vuln Triage Agent",
    short: "Scanner noise to approved patch tickets",
    pitch:
      "A LangGraph agent that turns vulnerability-scanner output into a short, prioritised list of patch tickets, waits for a person to approve them, then files them in Jira with a tamper-evident audit log.",
    when: "Dec 2026",
    role: "Solo project",
    context: "Tested live against Jira Cloud and a ServiceNow developer instance.",
    cats: ["ai", "backend"],
    metrics: [
      { value: "32 → 18", label: "scanner findings on 14 hosts, reduced to patch tasks" },
      { value: "32/32", label: "patch-applicability checks against vendor advisories" },
      { value: "12/12", label: "guardrail red-team cases caught" },
    ],
    stack: ["Python", "LangGraph", "Mistral", "Guardrails", "Human-in-the-loop", "RBAC", "SQLite", "Jira", "ServiceNow", "GitHub Actions", "pytest"],
    links: [{ label: "Code on GitHub", href: "https://github.com/SujahathMSM/vuln-triage-agent" }],
    media: { kind: "video", src: "/media/vulntriage.mp4", poster: "/media/vulntriage-poster.webp", caption: "A 35-second walkthrough from a real run: triage, approval with roles and four-eyes, tickets filed in Jira, and the audit chain catching an edit." },
    extraMedia: [
      {
        kind: "image",
        src: "/media/vulntriage-hero.webp",
        alt: "Scanner findings, CMDB context and threat intel flow through a triage engine, guarded model drafts and human approval into Jira tickets and an audit log.",
        width: 1800,
        height: 889,
        caption: "The whole flow on one page: code scores, the model writes, a person approves.",
      },
    ],
    problem: [
      "Scanners produce long lists sorted by CVSS. But severity isn't likelihood: a 9.8 nobody exploits can matter less than a 7.5 that's on CISA's list of exploited bugs and sits on an internet-facing payment server.",
      "And a ticket that recommends a fix version that is still vulnerable is worse than no ticket.",
    ],
    approach: [
      "Code decides; the model writes. Priority, due date, target version and the CVE list are computed from KEV, EPSS, CVSS, asset criticality and internet exposure, and every point is shown on the ticket. Mistral only explains the risk, so a bad or hijacked model can't turn a P1 into a P4.",
      "Patch applicability, not just CVE matching. Installed versions from the CMDB are checked against NVD's vulnerable ranges, and the agent only suggests the smallest version that fixes every CVE in the ticket.",
      "Guardrails on every draft: schema validation, no invented CVEs, versions or priorities, and prompt-injection detection. Scanner text goes in as untrusted data. A failing draft is retried once with the violations, then replaced by a template.",
      "The run pauses with a LangGraph interrupt and resumes from a SQLite checkpoint, hours later and from another terminal. Roles are enforced, nobody can approve a run they started, and every step goes into an append-only, SHA-256 hash-chained audit log.",
    ],
    results: [
      "32 findings on 14 hosts became 18 tasks, including 2 scanner false positives it caught.",
      "Priority matched an analyst on 30 of 32 findings. The two disagreements are reported, not hidden.",
      "Live test: 18 of 18 Jira tickets created. A second run added 18 comments and 0 duplicates.",
      "The real systems caught five things the mocks missed, such as Jira Cloud returning 410 for the old search endpoint.",
      "Mistral Small with reasoning off passed all 18 drafts first try in 10 s. Large 4 at high reasoning passed 11 and timed out on 6. The hard decisions are in code, so the model doesn't need to reason.",
    ],
    pullQuote: { text: "A bad model can produce a badly worded ticket, but not a wrong priority.", source: "From the vuln-triage-agent README" },
    playground: { id: "vuln", title: "Score a finding yourself", intro: "Pick a real finding from the bundled scan, or change the signals. The points, tiers and override rules are the project's own policy, running in your browser." },
    diagram: vulnDiagram,
  },

  freightops: {
    slug: "freightops",
    title: "FreightOps Agent",
    short: "Checks freight invoices before they're paid",
    pitch:
      "A carrier invoice comes in. An LLM reads it, code checks it against the shipment and the agreed rates, and the agent either approves it or hands it to an operator with a short explanation of what's wrong.",
    when: "Dec 2026",
    role: "Solo project",
    cats: ["ai", "backend"],
    metrics: [
      { value: "37/37", label: "planted invoice problems caught, with 0 false findings" },
      { value: "0", label: "unsafe auto-approvals across 48 test invoices" },
      { value: "13.6 s", label: "median per invoice with a 4B model on a 4 GB laptop GPU" },
    ],
    stack: ["TypeScript", "Temporal", "PostgreSQL", "Next.js", "Ollama", "Zod", "Structured outputs", "Vitest", "Docker"],
    links: [{ label: "Code on GitHub", href: "https://github.com/SujahathMSM/freightops-agent" }],
    media: {
      kind: "image",
      src: "/media/freightops-review.webp",
      alt: "The review page: the original invoice on the left, the extracted lines on the right, with an unmapped charge highlighted.",
      width: 800,
      height: 497,
      caption: "The review page. The original document sits next to the extraction, and changing a charge type teaches the agent.",
      light: true,
    },
    extraMedia: [
      {
        kind: "image",
        src: "/media/freightops-temporal.webp",
        alt: "Temporal event history for one invoice: routed to review, an escalation timer, the review signal, then a timer until Friday.",
        width: 800,
        height: 491,
        caption: "One invoice in Temporal: routed to review, escalation timer cancelled by the operator, then held until the customer's invoicing day.",
        light: true,
      },
      {
        kind: "image",
        src: "/media/freightops-memory.webp",
        alt: "A deliberately wrong operator correction applied from memory, and the checks flagging the result.",
        width: 800,
        height: 497,
        caption: "A deliberately wrong lesson, applied from memory and still caught by the checks.",
        light: true,
      },
    ],
    problem: [
      "Freight invoices arrive in every layout, and overbilling hides in them: a charge that was never agreed, the same charge twice under different wording, a rate that's slightly off. Pay it and re-bill the customer, and the mistake is now theirs too.",
    ],
    approach: [
      "The LLM reads; code decides. The model turns a messy document into structured data. Sums, rate comparisons, duplicate detection and the approve-or-review decision are plain TypeScript that gives the same answer every time.",
      "No confidence score from the model. The confidence signal is the cross-checks: the container number's ISO 6346 check digit, lines that add up to the printed total, every charge matching the agreed rate within 0.5%.",
      "Ollama is called with the JSON schema as its format. If the output still fails Zod validation, the errors go back once; after that a person reads the document.",
      "Each invoice is a Temporal workflow. The review is a signal, escalation after 24 hours is a durable timer, and a customer who only takes invoices on Fridays is a durable sleep that survives deploys.",
      "When an operator corrects a charge type, it's stored as an alias for that carrier. The next invoice uses it without asking the model, and the checks still run on the result.",
    ],
    results: [
      "Rules eval: 37 of 37 planted problems found, 0 false findings, 0 unsafe auto-approvals. It runs in CI and must stay at 100%.",
      "48 invoices from three invented carriers in three layouts, including a bilingual German and English invoice with European number formats.",
      "Claude Sonnet 5.5, Muse Wonder and Mistral Large 4 all scored 100%. A local 4B model missed 2 invoice numbers but no amounts or charge codes. Sonnet was about 5 times faster than the rest.",
      "Workflow tests skip through the 24-hour SLA and the wait until Friday in under a second each.",
    ],
    playground: { id: "freightops", title: "Plant a problem in an invoice", intro: "This is invoice inv-007 from the eval set, against the agreed rates for shipment FLX-10237. Plant a problem or edit any field, and the project's own checks decide: auto-approve or a person." },
    diagram: freightDiagram,
  },

  shipcheck: {
    slug: "shipcheck",
    title: "ShipCheck",
    short: "Agents review a release, a person ships it",
    pitch:
      "Point it at a git repo. Three specialist agents review the latest changes in parallel, a tool-calling critic checks their findings against the code, and a person approves the ship or no-ship verdict.",
    when: "Dec 2026",
    role: "Solo project",
    cats: ["ai"],
    metrics: [
      { value: "11", label: "critic tool calls in one real run, each citing file and line" },
      { value: "0", label: "verdicts decided by a model. Rules decide." },
      { value: "28", label: "tests, including checkpoint and resume" },
    ],
    stack: ["Python", "LangGraph", "Multi-agent systems", "Tool calling", "Mistral", "LangSmith", "Human-in-the-loop", "PostgreSQL", "Docker", "GitHub Actions", "pytest"],
    links: [{ label: "Code on GitHub", href: "https://github.com/SujahathMSM/shipcheck" }],
    media: { kind: "video", src: "/media/shipcheck.mp4", poster: "/media/shipcheck-poster.webp", caption: "A condensed replay of a real run with Mistral: the critic makes 11 tool calls, challenges two findings, and the human gate confirms no-ship." },
    problem: [
      "An AI reviewer that's confident and wrong is worse than none. It blocks good releases and waves bad ones through, and nobody can say why it decided what it did.",
    ],
    approach: [
      "Ingest shells out to git and pytest and runs a secret scan and breaking-change rules. Security, tests and breaking-change agents then run in parallel as a LangGraph fan-out.",
      "A critic plans its own checks with read-only tools bound to the repo under review: read a file, diff it, search, read the log. Path escapes and .git are blocked, output is truncated, unknown tools are refused, and after 6 turns it must conclude.",
      "Any critical or high finding means no-ship. Models write the narrative but never decide the verdict, so runs are reproducible and testable offline.",
      "A LangGraph interrupt pauses at an approval gate. The person can override either way, and the Postgres checkpoint survives restarts. A small model runs the specialists and a larger one the critic.",
    ],
    results: [
      "On a test repo with a committed key and an edited test, the critic pushed back: the key was AWS's public documentation example, and the test, not the app, was wrong.",
      "In an earlier run it caught a false positive in ShipCheck's own breaking-change rule, which led to a stricter Conventional Commits check.",
      "28 tests run offline with a fake model, plus a verdict eval over the fixtures, on every push. LangSmith traces show model spend and every critic tool call.",
    ],
    playground: { id: "shipcheck", title: "Decide a release", intro: "Choose what went into the latest commit. The specialists' severities and the verdict rule are the project's; the critic adds notes but can't change the verdict, and you make the final call." },
    diagram: shipcheckDiagram,
  },

  "hrflow-cdc": {
    slug: "hrflow-cdc",
    title: "HRFlow CDC",
    short: "HR changes streamed into a warehouse",
    pitch:
      "Every change in an HR database streams into an analytics warehouse as it happens: MySQL to Debezium to Kafka to an async Python consumer to PostgreSQL, with the full employee history kept.",
    when: "Dec 2026",
    role: "Solo project",
    cats: ["backend"],
    metrics: [
      { value: "2.8 → 0.08 ms", label: "attendance query after partition pruning and a composite index, from 2.842 ms" },
      { value: "0", label: "duplicate rows when Kafka redelivers a record" },
      { value: "5", label: "checks before any model-written SQL runs" },
    ],
    stack: ["Python", "Kafka", "Debezium", "MySQL", "PostgreSQL", "Data warehousing", "FastAPI", "Pydantic", "Text-to-SQL", "Docker", "GitHub Actions", "pytest"],
    links: [{ label: "Code on GitHub", href: "https://github.com/SujahathMSM/hrflow-cdc" }],
    media: { kind: "diagram", spec: hrflowDiagram, title: "HRFlow CDC pipeline", caption: "From a row change in MySQL to the warehouse: bad records go to a dead-letter topic and the pipeline keeps flowing." },
    problem: [
      "Reporting on yesterday's export misses what happened today, and overwriting rows loses history: after a transfer, last year's report suddenly shows the employee in the new department.",
    ],
    approach: [
      "Debezium reads MySQL's binlog after an initial snapshot and publishes one event per row change to a Kafka topic per table.",
      "An async aiokafka consumer validates each event with Pydantic and commits the offset only after the write succeeds. Rows are keyed on their Kafka coordinates and inserted with ON CONFLICT DO NOTHING, so a redelivered message never duplicates.",
      "Records that fail validation, or that PostgreSQL rejects, go to a dead-letter topic with the original bytes and the reason.",
      "ELT in PostgreSQL: raw, staging and marts, with SCD Type 2 employee history and a month-partitioned attendance fact.",
      "An optional AI layer classifies leave requests and answers reporting questions in plain English. Model SQL is parsed with PostgreSQL's own parser, must be one SELECT on an approved view with allowed functions, and runs read-only as a restricted role with a row limit.",
    ],
    results: [
      "At-least-once delivery with an idempotent sink, so the warehouse sees each change effectively once.",
      "Recovery demo: kill the consumer with SIGKILL, make a change while it's down, restart, and nothing is lost.",
      "Benchmark on 120,000 rows: a sequential scan of the partition became a bitmap index scan, 2.842 ms to 0.075 ms on one local run.",
      "CI runs Ruff, 15 unit tests and a PostgreSQL integration test for replay idempotency and SCD Type 2 history.",
    ],
    playground: { id: "hrflow", title: "Kill the consumer mid-write", intro: "Push changes through Kafka, then crash the consumer after a write but before the commit. Restart it and watch the redelivered record land once. Then switch the idempotent sink off." },
    diagram: hrflowDiagram,
  },

  "oci-deploy-kit": {
    slug: "oci-deploy-kit",
    title: "OCI Deploy Kit",
    short: "git push to live HTTPS, with rollback",
    pitch:
      "From git push to a live HTTPS site on Oracle Cloud. Terraform builds the server, cloud-init sets it up, Caddy handles HTTPS, and every push deploys blue/green behind a health check.",
    when: "Dec 2026",
    role: "Solo project",
    cats: ["infra"],
    metrics: [
      { value: "0", label: "downtime switching from V1 to V2 on the live server" },
      { value: "1 command", label: "to roll back, and again to roll forward" },
      { value: "Blocked", label: "a release with a failing health check never reached users" },
    ],
    stack: ["Terraform", "Oracle Cloud", "Docker", "Caddy", "GitHub Actions", "CI/CD", "Blue/green deploys", "Bash", "Linux"],
    links: [
      { label: "Code on GitHub", href: "https://github.com/SujahathMSM/oci-deploy-kit" },
      { label: "Live demo", href: "https://68-233-115-151.sslip.io" },
    ],
    media: { kind: "video", src: "/media/ocideploy.mp4", poster: "/media/ocideploy-poster.webp", caption: "terraform apply, the first deploy, a V2 update, a rollback and a broken release that gets blocked." },
    extraMedia: [
      {
        kind: "image",
        src: "/media/ocideploy-blocked.webp",
        alt: "GitHub showing the commit with a broken health check and its production deployment marked failed.",
        width: 1582,
        height: 727,
        caption: "I made /healthz return 500 and pushed it. The deploy failed at the health check and the site stayed on V2.",
        light: true,
      },
    ],
    problem: [
      "Small apps often get deployed by SSHing in and restarting a container. A bad release takes the site down until someone notices, and rolling back means remembering what was running before.",
    ],
    approach: [
      "terraform apply creates the network, firewall rules, a VM and a reserved public IP. Delete it and rebuild it identically in minutes.",
      "On first boot, cloud-init installs Docker and Caddy, opens ports 80 and 443 in Oracle's host firewall, creates a locked-down deploy user and turns off password SSH.",
      "Each push builds an image tagged with the commit, pushes it to GHCR, then SSHes in and runs deploy-app.",
      "The new release starts in the idle slot. Caddy only switches traffic after /healthz passes, and the previous release is kept for instant rollback. Caddy gets and renews the Let's Encrypt certificate on its own.",
    ],
    results: [
      "All three tests ran on the live server: a zero-downtime update, a rollback in one command, and a broken release blocked by its health check.",
      "The tfvars and Terraform state stay out of git, and state can live in OCI Object Storage.",
      "It runs on Oracle's free tier, and the deploy workflow can be copied into any app repo.",
    ],
    playground: { id: "oci", title: "Push a broken release", intro: "Two slots, one live. Push a release and watch it start in the idle slot and pass its health check before Caddy switches. Then push one with a broken /healthz, and roll back." },
    diagram: ociDiagram,
  },

  floortrace: {
    slug: "floortrace",
    title: "FloorTrace",
    short: "From a camera to a live floor map",
    pitch:
      "Follow a pedestrian from a fixed camera onto a live overhead map. People are tracked with YOLOX and ByteTrack, their foot positions are projected onto the floor, and the image and the map reach the browser together.",
    when: "Dec 2026",
    role: "Solo project",
    cats: ["ai", "backend"],
    metrics: [
      { value: "4 points", label: "on the pavement calibrate the camera-to-floor mapping" },
      { value: "1 frame", label: "the camera box and its map dot always come from the same frame" },
      { value: "CPU", label: "detection runs without a GPU, from one docker compose up" },
    ],
    stack: ["Python", "Computer vision", "OpenCV", "YOLOX", "ByteTrack", "FastAPI", "WebSocket", "Docker"],
    links: [{ label: "Code on GitHub", href: "https://github.com/SujahathMSM/floortrace" }],
    media: { kind: "video", src: "/media/floortrace.mp4", poster: "/media/floortrace-poster.webp", caption: "Numbered boxes follow pedestrians on the left, and the matching dots move across the overhead map on the right." },
    extraMedia: [
      {
        kind: "image",
        src: "/media/floortrace-ground.webp",
        alt: "A tracked pedestrian and four labelled pavement landmarks in the camera image, beside the matching point on a square overhead grid.",
        width: 1152,
        height: 550,
        caption: "Four landmarks define the homography. The foot point is the bottom centre of each tracked box.",
      },
    ],
    problem: [
      "A camera tells you where people are in pixels. A floor plan needs positions on the ground. And if the box and the dot come from different frames, the map quietly lies.",
    ],
    approach: [
      "FFmpeg publishes the camera over RTSP through MediaMTX. OpenCV always takes the newest frame, so a slow detector never falls behind.",
      "YOLOX finds people and ByteTrack gives each one a stable ID. The bottom centre of each box is the foot point.",
      "Four matching points on the pavement and on the map define a homography. OpenCV computes it once and applies it to every foot point inside the mapped area.",
      "One worker runs inference for every viewer. FastAPI sends the JPEG, the boxes and the map positions over a WebSocket as one snapshot. Each viewer acknowledges an update before it gets the next, and a viewer stalled for 3 seconds is dropped without affecting the others.",
    ],
    results: [
      "The demo clip and the model ship with the repo, so the whole thing starts with one docker compose up and runs on the CPU.",
      "The first version used OpenCV's HOG detector. The walkthrough in the repo compares it with YOLOX on the same scene.",
      "Honest limits: IDs can change after a long occlusion, and the demo map uses relative units until real floor measurements are supplied.",
    ],
    playground: { id: "floortrace", title: "Map a camera onto the floor", intro: "This is the demo frame and calibration from the repo. Drag a foot point and watch its floor position update; drag a corner and the whole mapping changes. The README's example pixel (309, 292) maps to about (57.47, 88.47)." },
    diagram: floorDiagram,
  },
};
