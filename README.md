# Naman K Sanil — Neural Universe portfolio

A scroll-driven 3D portfolio. One field of 14,000 particles changes shape as you scroll through the sections. It also has an AI twin powered by Claude, a ⌘K command palette with a hidden terminal, and live GitHub stats.

| Section | The particle field becomes… |
| --- | --- |
| Home | a brain, with synapses firing |
| About | a wireframe data cube |
| Skills | a constellation: one cluster per discipline, lit on hover |
| Projects | a galaxy ring with holographic project panels in orbit |
| Experience | a double helix with a band of light climbing it |
| GitHub | a terrain whose ridges come from your real public activity |
| Contact | an "NS" monogram that blows apart when you hover the email |

## Stack

- **Vite + React 19 + TypeScript**, Tailwind CSS v4
- **3D:** three.js via `@react-three/fiber` and custom GLSL shaders, drawn as ink-on-paper particles (normal alpha blending, no post-processing)
- **Look:** a light "lab paper" palette (warm paper `#f4f2ec`, ink `#0e1116`, electric-indigo accent `#3d35f5`, teal and violet); every color is a token in `src/styles/index.css`
- **Motion:** Lenis smooth scroll and GSAP; Framer Motion for overlays
- **State:** zustand, shared between the DOM and the render loop
- **AI twin:** `@anthropic-ai/sdk` in a Vercel function (`api/chat.ts`), streaming
- **Fonts:** self-hosted through Fontsource: Unbounded, Inter, JetBrains Mono

## Scripts

```bash
npm install
npm run dev        # http://localhost:5173. /api/* runs locally, no Vercel CLI needed
npm test           # vitest: shapes, data integrity, API validation
npm run build      # typecheck + production build to dist/
npm run preview    # serve dist/ (static only; /api needs `npm run dev` or Vercel)
```

## Editing content

Every word on the site lives in **`src/data/profile.ts`**: projects, metrics, timeline, skills, certifications and contact details. The page, the command palette, the terminal and the AI twin's system prompt (`src/data/twin.ts`) all read from it, so they never drift apart.

Still to fill in:
- [ ] `socials.linkedin`: the LinkedIn buttons stay hidden while it's empty
- [ ] `liveUrl` on each project, if it's public
- [ ] Drop `resume.pdf` into `public/`. The Résumé button appears automatically once the file exists.

## Environment variables

Copy `.env.example` to `.env.local` for local dev, and add the same keys in **Vercel → Project → Settings → Environment Variables**.

| Name | Needed for |
| --- | --- |
| `ANTHROPIC_API_KEY` | The AI twin. Without it, the chat shows a friendly "offline, email me" state. |
| `GITHUB_TOKEN` | Optional. Raises GitHub's rate limit for `/api/github`, which is also edge-cached for an hour. |

The AI twin uses `claude-opus-5-5` at low effort with a cached system prompt. Replies are capped at 1,024 tokens, and each visitor's message at 500 characters. There is a best-effort rate limit per IP. **Set a monthly spend limit in the Anthropic Console** before you share the link widely. To make it cheaper, change `MODEL` in `api/chat.ts` to `claude-haiku-5-5`.

## Debug flags

Add these to the URL:

| Flag | Effect |
| --- | --- |
| `?reduced=1` | Static mode, as if the OS asked for reduced motion: no WebGL, no smooth scroll. |
| `?lite=1` | 5,000 particles and no antialiasing, as on phones. |
| `?debug` | Exposes the store as `window.__ns` and lets the scene's easing settle in throttled tabs. |

## Keyboard

- `⌘K` / `Ctrl K`: command palette
- `` ` ``: terminal (`help`, `ls projects`, `cat mambojambo`, `sudo hire naman`, `matrix`…)
- `Esc`: closes any overlay
- `←` / `→`: switch projects inside a case study

## Deploying

The site is set up for Vercel (`vercel.json`): Vite framework preset, `dist/` output, long-lived caching for hashed assets, and the `api/` functions. Push to the connected repository, or run `vercel --prod`.

## Structure

```
api/            Vercel functions: chat.ts (AI twin), github.ts (stats)
tests/          API tests (kept out of api/, where every file becomes a function)
src/data/       profile.ts (all content), twin.ts (AI system prompt)
src/three/      Scene, NeuralField, shapes, shaders, keyframes, ProjectOrbit, ClusterLabels
src/sections/   Hero, About, Skills, Projects, CaseStudy, Experience, GitHubStats, Contact, Footer
src/components/ Nav, Preloader, CommandPalette, Terminal, AIChat, ChatLauncher, Cursor, Overlays
src/lib/        scroll (Lenis+GSAP), store (zustand), sound (WebAudio), reveal, capabilities
```
