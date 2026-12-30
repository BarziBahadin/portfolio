# BarziOS

The portfolio of Barzi Bahaalddin. It opens as a small desktop, and every project is an app on it.

![BarziOS, a desktop with project windows open above a dock of app icons](docs/desktop.webp)

## What's inside

- **Desktop** (`/`): 11 projects in windows, each with a real screen and real code. There is a Terminal too. Type `help`.
- **Gallery** (`/gallery`): the same projects on a 3D turntable. Turn a device around to read its code.
- **Kilim** (`/kilim`): a rug woven from my 2026 commits. Each band is a project, and more rows means more commits.

| Gallery | Kilim |
|---|---|
| ![Nightframe on a laptop and an iPhone, on the 3D turntable](docs/gallery.webp) | ![The kilim, with one patterned band for each project](docs/kilim.webp) |

The introduction is in English, Kurdish and Arabic. It works on phones and with a keyboard, and animation is off for anyone who asks for reduced motion.

## Built with

Next.js 16, React 19, TypeScript, three.js and plain CSS. Code samples are coloured by Shiki when the site is built.

## Run it

```bash
npm install
npm run dev
```

Then open [localhost:3000](http://localhost:3000). For the finished version, run `npm run build` and then `npm run start`.

## Change it

| To change | Open |
|---|---|
| Words, projects, jobs, skills, notes | `lib/data.ts` |
| Project screens and app icons | `public/work/` |
| Code samples, one file per project | `data/code/` |
| Commit counts | run `node scripts/commits.mjs`, with the project repos in the folders next to this one |
| Papers | `data/research.json`, with the PDFs in `public/research/` |
| Desktop, windows, dock, Terminal | `components/os/` |
| Gallery | `app/gallery/` |
| Kilim | `app/kilim/` |

A new project needs an entry in `lib/data.ts`, a screen, a code sample, an icon in `components/os/icons.tsx`, a device in `app/gallery/looks.ts` and a pattern in `app/kilim/weave.ts`.
