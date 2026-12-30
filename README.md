# Barzi Bahaalddin, portfolio

Next.js 16, React 19, TypeScript and plain CSS.

| To change | Open |
|---|---|
| Words, projects, jobs | `lib/data.ts` |
| Papers | `data/research.json` |
| Colours, spacing, type | `app/globals.css` |
| Home page, a small desktop | `components/os/` |
| 3D gallery | `app/gallery/` |
| Kilim woven from commits | `app/kilim/` |
| Project screens | `public/work/` |
| Code samples | `data/code/` |
| Commit calendar | run `node scripts/commits.mjs` |

## Updating Content

All site content lives in two files:

- **`lib/data.ts`** — profile info, experience, skills, certifications, education, and the three-language intro
- **`data/research.json`** — academic papers (title, abstract, date, PDF path)

### Adding a research paper

1. Place the PDF in `public/research/`
2. Add an entry to `data/research.json`:

```json
{
  "id": "paper-018",
  "title": "Your Paper Title",
  "abstract": "Paper abstract text...",
  "date": "2025-06",
  "file": "/research/Your Paper Title.pdf"
}
```

### Removing a research paper

1. Delete the PDF from `public/research/`
2. Remove the corresponding entry from `data/research.json`

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build & Deploy

```bash
npm run build   # production build
npm run start   # serve production build locally
```

