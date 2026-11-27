/* The Services page. Every "proof" slug is a project in projects.ts; the page links to its teardown.
   Edit freely: wording, order, and whether a service shows at all. */

export type Service = {
  id: string;
  group: "engineering" | "content";
  name: string;
  forWho: string;
  includes: string[];
  proof?: string[]; // project slugs
  background?: string; // for services without a project teardown
};

export const servicesIntro =
  "I take on a small number of freelance projects alongside my engineering work. Here's what I can build for you, and the projects that show I've done it before.";

export const services: Service[] = [
  {
    id: "backend",
    group: "engineering",
    name: "Backend and APIs",
    forWho: "For startups and teams that need a reliable API, or a backend that has outgrown its first version.",
    includes: [
      "FastAPI or Node.js services on PostgreSQL",
      "Sign-in, user roles and audit logs",
      "Background jobs, rate limits, retries and timeouts",
      "Tests, API documentation and a clean handover",
    ],
    proof: ["battery-platform", "team-ops-mcp"],
  },
  {
    id: "ai",
    group: "engineering",
    name: "AI features for your product",
    forWho: "For products that need AI that is accurate in real use, not just impressive in a demo.",
    includes: [
      "Search and Q&A over your own documents (RAG), with every answer tied to a source",
      "Answers that refuse when your documents don't cover the question",
      "Pulling data out of PDFs, invoices and photos, with the numbers checked by code",
      "Evaluation tests so a prompt or model change can't quietly make things worse",
      "Local models with Ollama when your data can't leave your servers",
    ],
    proof: ["aerointel", "bill-extractor", "evalx"],
  },
  {
    id: "agents",
    group: "engineering",
    name: "AI agents and automation",
    forWho: "For teams that want AI to take real actions safely, not just chat.",
    includes: [
      "Agents that use your tools through MCP, with role checks inside every tool",
      "An audit log of everything the agent does",
      "Guardrails where the model proposes and plain code decides",
      "Automations that remove repetitive work from your team's day",
    ],
    proof: ["team-ops-mcp", "gridtwin"],
  },
  {
    id: "iot",
    group: "engineering",
    name: "IoT and edge software",
    forWho: "For hardware and energy companies that need the software around their devices.",
    includes: [
      "Software for Raspberry Pi, ESP32 and STM32",
      "Modbus RTU, CAN and MQTT integration",
      "Telemetry stored in PostgreSQL and TimescaleDB, with live dashboards",
      "Failover so device and network faults never reach a control decision",
    ],
    proof: ["battery-platform", "gridtwin"],
  },
  {
    id: "devops",
    group: "engineering",
    name: "DevOps and deployment",
    forWho: "For projects that work on a laptop but aren't running reliably in production yet.",
    includes: [
      "Docker images and CI/CD pipelines on GitHub Actions or GitLab",
      "Linux server and cloud VM setup",
      "Secure remote access with WireGuard",
      "Builds for both ARM and x86 machines from one pipeline",
    ],
    proof: ["cgnat", "battery-platform"],
  },
  {
    id: "content",
    group: "content",
    name: "AI videos and social media posts",
    forWho: "For small businesses and pages that need steady, good-looking content without hiring an agency.",
    includes: [
      "Short AI-assisted videos for Reels, Shorts and TikTok: script, voice-over, captions and edit",
      "Facebook and Instagram posts: the copy and the designed graphics",
      "A simple monthly posting plan",
    ],
    background:
      "I was Editor in Chief of Majlis-Ul-Islam at the University of Moratuwa, where I ran the society's publications and social media.",
  },
];

/* How a project runs. A real sequence, so it is shown numbered. */
export const process = [
  { title: "A free 30-minute call", text: "You tell me what you need. I tell you honestly whether I'm the right person for it." },
  { title: "A written scope and a fixed quote", text: "What I'll build, what's not included, the timeline and the price, agreed before any work starts." },
  { title: "Building, with regular demos", text: "You see working software early and often, so there are no surprises at the end." },
  { title: "Handover", text: "The code, the documentation and the deployment are yours, explained so your team can run them." },
];
