# AI University Assistant — Complete Setup Guide

## Prerequisites

- Node.js 20+
- A Supabase account (free tier works)
- An OpenAI API key (GPT-4o access)
- A Vercel account (free tier)
- Optionally: Railway account for n8n

---

## Step 1 — Clone & Install Dependencies

```bash
# In the project folder
npm install
```

---

## Step 2 — Supabase Setup

### 2a. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) → New Project
2. Note your **Project URL** and **Anon Key** (Project Settings → API)
3. Note your **Service Role Key** (keep this secret!)

### 2b. Run the Database Schema

1. In Supabase dashboard → SQL Editor → New Query
2. Paste the entire contents of `supabase-schema.sql`
3. Click **Run**

### 2c. Create Storage Bucket

In Supabase → Storage → New Bucket:
- Name: `pdfs`
- Public: **OFF** (private)

Then in SQL Editor run:

```sql
-- Storage policies
create policy "Users can upload own PDFs"
  on storage.objects for insert
  with check (bucket_id = 'pdfs' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can read own PDFs"
  on storage.objects for select
  using (bucket_id = 'pdfs' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can delete own PDFs"
  on storage.objects for delete
  using (bucket_id = 'pdfs' and auth.uid()::text = (storage.foldername(name))[1]);
```

### 2d. Configure Auth

In Supabase → Authentication → URL Configuration:
- Site URL: `http://localhost:3000` (dev) or your Vercel URL (prod)
- Redirect URLs: add `http://localhost:3000/api/auth/callback`

---

## Step 3 — Environment Variables

Copy `.env.local.example` to `.env.local`:

```bash
cp .env.local.example .env.local
```

Fill in your values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
OPENAI_API_KEY=sk-your-openai-key
OPENAI_MODEL=gpt-4o
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## Step 4 — Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Step 5 — n8n Setup (Optional but recommended)

n8n handles background PDF processing and automation. You can skip this initially and use the built-in processing in the API routes.

### Deploy n8n to Railway

1. Go to [railway.app](https://railway.app) → New Project → Deploy from Template → n8n
2. Set environment variables in Railway:
   ```
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   OPENAI_API_KEY=sk-your-key
   N8N_ENCRYPTION_KEY=any-random-32-char-string
   WEBHOOK_URL=https://your-n8n.railway.app
   ```
3. Deploy and note your Railway URL

### Import Workflows

1. Open your n8n instance
2. Go to **Settings** → **Import Workflow**
3. Import the workflows from `n8n/workflows.json`
4. Activate each workflow

### Add n8n Webhooks to .env.local

```env
N8N_WEBHOOK_URL=https://your-n8n.railway.app/webhook
N8N_PDF_WEBHOOK=https://your-n8n.railway.app/webhook/process-pdf
```

---

## Step 6 — Deploy to Vercel

### 6a. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/ai-university-assistant.git
git push -u origin main
```

### 6b. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo
3. Add all environment variables from `.env.local`
4. For `NEXT_PUBLIC_APP_URL`, use your Vercel URL: `https://your-app.vercel.app`
5. Click **Deploy**

### 6c. Update Supabase Auth URLs

After deploying, update in Supabase → Auth → URL Configuration:
- Site URL: `https://your-app.vercel.app`
- Add Redirect URL: `https://your-app.vercel.app/api/auth/callback`

---

## Folder Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx         # Login page
│   │   └── signup/page.tsx        # Signup page
│   ├── (dashboard)/
│   │   ├── layout.tsx             # Dashboard shell with sidebar
│   │   ├── dashboard/page.tsx     # Main dashboard
│   │   ├── chat/page.tsx          # AI chat
│   │   ├── pdf/page.tsx           # PDF notes chat
│   │   ├── timetable/page.tsx     # Timetable manager
│   │   ├── assignment/page.tsx    # Assignment helper
│   │   └── settings/page.tsx      # User settings
│   ├── api/
│   │   ├── chat/route.ts          # Streaming chat API
│   │   ├── pdf/route.ts           # PDF upload & management
│   │   ├── timetable/route.ts     # Timetable CRUD
│   │   ├── assignment/route.ts    # Assignment + AI generation
│   │   └── auth/callback/route.ts # Supabase OAuth callback
│   ├── globals.css
│   ├── layout.tsx                 # Root layout
│   └── page.tsx                   # Landing page
├── components/
│   ├── auth/                      # Login & Signup forms
│   ├── chat/                      # ChatWindow, MessageBubble, ChatSidebar
│   ├── layout/                    # Sidebar, Navbar, ThemeProvider
│   ├── pdf/                       # FileUpload, PDFChatSection
│   ├── timetable/                 # TimetableView, TimetableForm
│   ├── assignment/                # AssignmentView
│   ├── settings/                  # SettingsForm
│   └── ui/                        # Base UI components (shadcn-style)
├── lib/
│   ├── ai/
│   │   ├── openai.ts              # OpenAI client singleton
│   │   ├── prompts.ts             # System prompts for each mode
│   │   ├── chat-service.ts        # Streaming & non-streaming chat
│   │   ├── pdf-service.ts         # PDF extraction, chunking, RAG
│   │   └── assignment-service.ts  # AI idea & outline generation
│   ├── supabase/
│   │   ├── client.ts              # Browser Supabase client
│   │   ├── server.ts              # Server Supabase client
│   │   ├── middleware.ts          # Auth middleware
│   │   └── queries.ts             # All DB queries
│   └── utils/
│       └── index.ts               # Helper functions
├── types/index.ts                 # All TypeScript types
└── middleware.ts                  # Auth route protection
```

---

## Security Best Practices Applied

1. **Row-Level Security (RLS)** — All Supabase tables have RLS enabled. Users can only access their own data.
2. **Server-side auth validation** — Every API route validates the user session before processing.
3. **Input validation** — All API routes use Zod schemas for request validation.
4. **Environment variables** — All secrets are in `.env.local`, never hardcoded.
5. **File size limits** — PDF uploads are capped at 10 MB.
6. **File type validation** — Only `.pdf` files are accepted.
7. **Private storage** — PDF bucket is private with per-user path policies.

---

## Future Scaling Roadmap

### Phase 2 — Embeddings & RAG
- The database schema already has `pdf_chunks` table with `vector(1536)` column
- The `match_pdf_chunks` SQL function is ready for semantic search
- To enable: ensure `storePDFChunks()` in `pdf-service.ts` runs successfully (needs OpenAI embeddings credits)

### Phase 3 — Voice Assistant
- Add Web Speech API on the frontend for voice input
- Use OpenAI TTS API for voice output
- The chat API already supports streaming — just pipe audio chunks

### Phase 4 — WhatsApp/Telegram Bot
- Deploy n8n with a Telegram or WhatsApp (via Twilio) trigger node
- The timetable-query workflow in `n8n/workflows.json` is a template
- Point bot messages to the existing API routes

### Phase 5 — Multi-Agent System
- Add an orchestrator agent that routes questions to specialized sub-agents
- Use the Vercel AI SDK's `generateObject` for structured outputs
- Add a knowledge base agent for persistent learning

### Phase 6 — Multi-tenancy / Institution Plans
- Add `organizations` table
- Add institution-level admin dashboard
- Add role-based access (student, teacher, admin)

---

## Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| `401 Unauthorized` on API calls | Check `.env.local` Supabase keys; ensure session cookies are set |
| PDF text extraction fails | Some PDFs are image-only (scanned). Use OCR via Tesseract.js as fallback |
| Streaming doesn't work on Vercel | Set `maxDuration = 60` in API routes for Vercel Pro, or use Edge Runtime |
| RLS blocking inserts | Run the schema SQL again; check trigger `on_auth_user_created` exists |
| n8n webhook not receiving | Check Railway deployment logs; ensure webhook URL is correct in `.env.local` |
