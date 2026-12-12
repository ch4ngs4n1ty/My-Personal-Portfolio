# Personal Portfolio — Ethan Chang

A fast, single-page developer portfolio built with React and Vite, with an
animated canvas background and an AI chat widget that answers questions about
my work (the chat is hidden on the live site while I finish it).

[Open the portfolio](https://ch4ngs4n1ty.github.io/My-Personal-Portfolio/) · [GitHub profile](https://github.com/ch4ngs4n1ty)

## Visual identity

Warm near-black surfaces, cream serif typography, monospace labels, and muted gold/rust accents connect the site to the custom constellation artwork on my GitHub profile. The portfolio keeps project details in text alongside its visual previews.

## Updating project evidence

Edit `src/data/projects.json` to keep descriptions aligned with the actual repositories. Distinguish available features from planned work, avoid stale commit counts, and use authentic screenshots when available. The current PlayIQ interface marks NCAAB as coming soon; the stock service uses in-memory caching; the movie database requires its original database access.

---

## Tech Stack

| Layer    | Technology                                               |
| -------- | -------------------------------------------------------- |
| Frontend | React 19, Vite 7                                         |
| Graphics | HTML canvas (animated background, constellation view)   |
| Content  | JSON-driven data (projects, experiences, tools)          |
| AI chat  | Cloudflare Worker → Anthropic Claude API                 |
| Hosting  | GitHub Pages (site) + Cloudflare Workers (chat backend)  |

## How It's Built

- **Component-driven UI.** Sections (About, Experience, Projects, Tools) are
  reusable React components rendered from JSON, so content updates never touch
  markup — edit the data files in [`src/data/`](src/data/) and the cards
  regenerate.
- **Custom visuals.** Canvas-drawn animated background, an intro overlay, and
  image modals. A button in the bottom-right corner opens the constellation, a
  3D map of every project, role, and tool; clicking a node jumps to its section.
- **"Ask Ethan" chatbot.** A Cloudflare Worker holds the Claude API key
  server-side, builds a system prompt from the real portfolio data, and streams
  answers back to the widget, so the key never reaches the browser. It's
  switched off for now with `SHOW_CHAT` in `src/App.jsx`.

## Running Locally

```bash
npm ci             # install locked dependencies
npm run dev        # start dev server at http://localhost:5173
npm run dev:all    # run the site + chat worker together
```

## Building & Deploying

```bash
npm run lint       # check source; resolve reported issues before release
npm run build      # production build → dist/
npm run deploy     # build and publish to GitHub Pages
npm run deploy:all # deploy site + Cloudflare chat worker
```

## Project Structure

```
src/
├── components/   # React UI components
├── data/         # projects.json, experiences.json, tools.json
├── App.jsx       # root component
└── main.jsx      # entry point
worker/           # Cloudflare Worker for the AI chat backend
```

> More detail on updating content and deployment lives in
> [DEPLOY-GUIDE.md](DEPLOY-GUIDE.md) and [HOW-TO-UPDATE.md](HOW-TO-UPDATE.md).
