# fantastic-pancake
A project to sync together similar sections across different resume versions. Nothing, unfortunately, to do with pancakes!

# Resume Sync

A minimal Next.js + TypeScript app that synchronises linked sections across multiple resumes via a Supabase backend.

---

## Features

- **Template panel** (left) — master source of truth; drag sections to resumes to link them
- **Resume grid** (right) — 2-column grid; click any resume to expand and edit it
- **Live sync** — editing a linked template box propagates content to every linked resume copy
- **Smart unlinking** — editing a resume's copy unlinks it; deleting the template copy removes all linked instances
- **Visual highlighting** — clicking a template box softly glows all resumes containing the linked copy
- **Drag-to-link** — drag any template box onto a resume card to create a linked copy
- **Tools bar** — select, add text box, add image box, link mode

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS |
| Backend | Supabase (Postgres + Auth + RLS) |
| State | React Context + useReducer |
| Icons | Lucide React |

---

## Setup

### 1. Clone & install

```bash
git clone <your-repo>
cd resume-sync
npm install
```

### 2. Supabase project

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `supabase/schema.sql`
3. Copy your project URL and anon key from **Settings → API**

### 3. Environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout with fonts
│   ├── page.tsx            # Server component — loads data, mounts provider
│   └── globals.css         # Tailwind + custom CSS
├── components/
│   ├── layout/
│   │   ├── Header.tsx      # App bar with title, tools, profile
│   │   ├── Workspace.tsx   # Main split layout
│   │   └── FAQButton.tsx   # Floating ? button + modal
│   ├── template/
│   │   └── TemplatePanel.tsx   # Left master template panel
│   ├── resume/
│   │   ├── ResumeCard.tsx      # Individual resume (collapsed + expanded)
│   │   └── ResumeGrid.tsx      # 2-col grid with add button
│   └── ui/
│       └── BoxComponent.tsx    # Reusable text/image box with link/delete
├── hooks/
│   └── useAppState.tsx     # Global state (context + useReducer) + all actions
├── lib/
│   ├── supabase.ts         # Browser Supabase client
│   ├── db.ts               # Data access layer (CRUD helpers)
│   └── utils.ts            # cn(), generateId(), now()
└── types/
    └── index.ts            # All TypeScript types
supabase/
└── schema.sql              # Postgres schema + RLS policies
```

---

## Linking Behaviour

| Action | Result |
|--------|--------|
| Drag template box → resume | Creates linked copy in resume |
| Edit template box content | Propagates to all linked resume copies |
| Delete template box | Removes linked copies from all resumes + deletes link group |
| Edit content in resume copy | Unlinks that copy (makes it independent) |
| Delete resume copy | Removes only that instance; template and other resumes unaffected |
| Click template box | Highlights all resumes that have a linked copy |

---

## Authentication

The app currently uses a `demo-user-local` fallback when no user session exists (for easy local development). To enable real auth:

1. Uncomment the `redirect('/login')` line in `src/app/page.tsx`
2. Create a `/login` route using Supabase Auth UI or your own form
3. The RLS policies in `schema.sql` will automatically scope all data to the authenticated user

---

## Customisation

- **Colours** — edit the `theme.extend.colors` block in `tailwind.config.ts`
- **Fonts** — swap the Google Fonts import in `globals.css` and update `--font-syne` / `--font-geist-sans`
- **Box sizes** — defaults live in `useAppState.tsx` inside `addTemplateBox` and `addBoxToResume`
