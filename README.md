# ✦ Concierge — AI Event Planner

An AI-powered corporate event planning platform that takes natural language event descriptions and returns structured venue proposals. Built for the Louder Full Stack Engineer Intern assignment.

**Live Demo:** [your-vercel-url.vercel.app]  
**GitHub:** [your-repo-url]

---

## Tech Stack

| Layer      | Technology              |
| ---------- | ----------------------- |
| Framework  | Next.js 14 (App Router) |
| AI         | Google Gemini 1.5 Flash |
| Database   | Supabase (PostgreSQL)   |
| Styling    | CSS Modules             |
| Deployment | Vercel                  |

---

## Features

- 🤖 **AI-powered proposals** — Natural language input → structured JSON via Gemini
- 💾 **Persistent history** — All searches saved to Supabase, visible on refresh
- ⚡ **Loading states** — Animated "AI is planning..." indicator
- 🃏 **Rich proposal cards** — Venue name, location, cost, highlights, justification
- 📱 **Responsive design** — Works on mobile and desktop
- ✨ **Example prompts** — One-click example queries to get started

---

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/your-username/ai-event-concierge.git
cd ai-event-concierge
npm install
```

### 2. Set up Supabase

1. Go to [supabase.com](https://supabase.com) → Create a new project
2. In the SQL Editor, run this query to create the table:

```sql
create table event_searches (
  id uuid default gen_random_uuid() primary key,
  created_at timestamptz default now(),
  user_query text not null,
  venue_name text not null,
  location text not null,
  estimated_cost text not null,
  why_it_fits text not null,
  headcount integer,
  duration text,
  budget text,
  highlights text[],
  venue_type text
);

-- Allow public read/write (for demo purposes)
alter table event_searches enable row level security;
create policy "Allow all" on event_searches for all using (true) with check (true);
```

3. Go to **Project Settings → API** and copy:
   - **Project URL**
   - **anon/public key**

### 3. Get a Gemini API Key

1. Go to [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Click **Create API Key**
3. Copy the key

### 4. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
GEMINI_API_KEY=your_gemini_api_key
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deployment (Vercel)

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project** → Import your repo
3. Add the three environment variables in Vercel's **Environment Variables** settings:
   - `GEMINI_API_KEY`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Click **Deploy**

---

## API Reference

### `POST /api/events`

Generate a venue proposal from a natural language description.

**Request body:**

```json
{
  "query": "A 10-person leadership retreat in the mountains for 3 days with a $4k budget"
}
```

**Response:**

```json
{
  "id": "uuid",
  "venue_name": "The Cliffside Lodge",
  "location": "Asheville, NC",
  "estimated_cost": "$3,200 - $4,000",
  "why_it_fits": "...",
  "highlights": ["Mountain views", "Full AV setup", "Team dining"],
  "venue_type": "Mountain Lodge",
  "headcount": 10,
  "duration": "3 days",
  "budget": "$4,000"
}
```

### `GET /api/history`

Retrieve the 20 most recent proposals (persisted in Supabase).

---

## Project Structure

```
app/
  api/
    events/route.ts     # POST — AI proposal generation
    history/route.ts    # GET — fetch past searches
  page.tsx              # Main UI (search + results + history)
  page.module.css       # All styles
  layout.tsx            # Root layout + fonts
  globals.css           # Global CSS variables + animations
lib/
  supabase.ts           # Supabase client
```

---

_Built by Sanskriti · March 2026_
