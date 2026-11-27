# sujahathsiddeek.com

My portfolio: a Next.js site exported as static files and served by GitHub Pages.

Every project has a teardown page with a demo that runs in the browser and shows the project's main idea. The trip times, scores and costs in those demos come from each project's own README or evaluation results.

| Page | Interactive part |
|---|---|
| Home | A simulated oscilloscope of the GridTwin bench: pick a controller version and inject an over-voltage |
| Home, Work | "What are you hiring for?" filter that highlights the projects that match a role, a Story/Index toggle, and shareable links such as `/?hiring=ai#work` or `/?hiring=backend&view=index#work` |
| Home, hero | Before → after strip with the three strongest measured results (edit `proof` in `src/content/profile.ts`) |
| Home, Contact | Time-zone overlap with the UAE, Romania and Central Europe, summer time included (edit `overlapZones`) |
| Home, Experience | A career trace on a scope screen: each role is a pulse, click one (or use the tabs) to open it |
| GridTwin-HIL | All five campaign rounds, before and after each fix |
| AeroIntel | Drag the distance gate and see which questions get answered or refused |
| Energy Bill Extractor | Edit the fields or plant an error; 8 of the 11 checks run live, including the MPAN check digit |
| evalX | Try to get a regression past the per-case CI gate |
| Team Ops MCP | Call tools as different users and watch the audit log fill up |
| CGNAT tunnel | Follow one HTTPS request hop by hop, then switch off the tunnel or the keepalive |
| Battery platform | Put the meter and the BMS on one RS485 bus, then split them |

There's also a command palette (`Ctrl K`, `⌘K` or `/`), a dark and a light theme, a stack explorer that shows where each tool was used, certificates with verify links, and a one-click Europass CV download.

## Run it locally

```bash
npm install
npm run dev          # http://localhost:3000
```

Production build, the same one GitHub Pages serves:

```bash
npm run build        # writes the static site to ./out
npx serve out
```

Requires Node 20 or newer.

## Where things live

```
src/content/projects.ts     every project: text, metrics, links, media, diagram
src/content/profile.ts      name, links, experience, certificates, languages, skills, principles
src/content/services.ts     the Services page: services, who each is for, what it includes, proof projects, how a project runs
src/app/services            the Services page (/services/)
src/lib/scope-sim.ts        the oscilloscope simulation and GridTwin round data
src/lib/bill-checks.ts      the bill checks, including the MPAN check digit
src/components/playgrounds  one file per interactive demo
src/components/home         home page sections
src/app/work/[slug]         the teardown page template
cv/europass-cv.html         source of the downloadable CV (public/Sujahath-Siddeek-Europass-CV.pdf)
public/media                screenshots, the bench photo and the CGNAT explainer from the project repos
public/og-image.png         the link preview image
```

## Common edits

**Change a project's text or numbers.** Edit its entry in `src/content/projects.ts`.

**Add a project.** Add an entry to `projects` in `src/content/projects.ts`. The teardown page, the command palette, the hiring filter (via `cats`) and the stack explorer pick it up. To give it a demo, add a component in `src/components/playgrounds` and register it in `Playground.tsx`.

**Update the CV.** Edit `cv/europass-cv.html`, open it in Chrome or Edge, print it with "Save as PDF" (A4, background graphics on) and save over `public/Sujahath-Siddeek-Europass-CV.pdf`. The download links are in the hero, the nav bar, the contact section, the footer and the command palette; set `cvUrl: ""` in `src/content/profile.ts` to hide them all.

**Rename "teardown".** Every button, heading and palette group reads `writeupName` in `src/content/profile.ts`.

**Change a role.** Each entry in `experience` has a summary, highlights, optional impact numbers and a stack. The career trace draws itself from the dates.

**Change colours or fonts.** Colour tokens are at the top of `src/app/globals.css`, with separate dark and light values. Fonts are self-hosted from `src/fonts` and set up in `src/app/layout.tsx`.

## Deploy (Cloudflare)

The code lives at github.com/SujahathMSM/sujahathsiddeek.com. Cloudflare builds and serves it; the domain is registered at Spaceship.

1. **Add the domain to Cloudflare.** In the Cloudflare dashboard, add `sujahathsiddeek.com` on the Free plan. Cloudflare gives you two nameservers.
2. **Point the domain at Cloudflare.** In Spaceship, open the domain, choose custom nameservers and paste Cloudflare's two. Cloudflare emails you when the domain is active (minutes to a few hours).
3. **Connect the repo.** Workers & Pages → Create → Import a repository → GitHub → `sujahathsiddeek.com`.
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   `wrangler.jsonc` tells Cloudflare to serve `./out` and to use `out/404.html` for unknown pages. `.node-version` pins Node 22.
4. **Attach the domain.** In the Worker: Settings → Domains & Routes → Add → Custom domain → `sujahathsiddeek.com`, then again for `www.sujahathsiddeek.com`.
5. **Optional, free email forwarding.** Domain → Email → Email Routing: forward `hello@sujahathsiddeek.com` to your Gmail.

Every push to `main` now rebuilds and redeploys the site. To check a deploy locally first:

```bash
npm run build
npx wrangler deploy --dry-run
```

`setup/deploy.yml` is the old GitHub Pages workflow and isn't used any more; it's safe to delete.

## Checked before shipping

- Static export builds with no type errors.
- axe-core finds no WCAG 2 A/AA problems on the home page (both themes), every teardown and the mobile layout.
- Works with the keyboard alone: skip link, command palette, every playground control.
- No horizontal scrolling at 360 px.
- With reduced motion turned on, nothing animates on its own; the demos jump straight to their results.

## Credits

Fonts: [Mona Sans](https://github.com/github/mona-sans) and [Martian Mono](https://github.com/evilmartians/mono), both under the SIL Open Font License (copies in `src/fonts`). Built with Next.js, React, Tailwind CSS, Motion and cmdk.
