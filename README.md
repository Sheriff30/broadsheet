# Broadsheet

A magazine about ordinary things, printed in cyan, magenta and yellow, and the newsroom where it is written.

**Live:** https://broadsheet-eta.vercel.app

## What it does

- Pictures printed in three inks that mix where they overlap; the plates slip when you reach for them
- A masthead whose letters widen under the pointer, with a variable font
- Stories to read with a line of ink for progress, to keep, and to answer with a letter to the editor
- A desk to write at: a live page beside the form, a count of words, drafts, printing and taking back
- No account needed: a visitor becomes a guest, and keeps everything if they sign up later

## How it is built

- Next.js 16 (App Router): pages are Server Components, changes are server actions, and forms work before the scripts arrive
- Supabase for accounts and data, reached only from the server. The key in `.env.production` is the project's public one, made to be seen: Row Level Security is what protects the data.
- Tailwind CSS 4, Radix UI, Zod
- English and Arabic, light and dark, each language with its own addresses
- What a writer types is split into paragraphs, headings and quotes and drawn as text: no HTML is ever stored or trusted
- A story can’t be printed without a headline, a standfirst and a body; the database refuses it too (`ready_to_print`)

## Run it

```bash
pnpm install
cp .env.example .env.local   # your Supabase project's URL and publishable key
pnpm dev
```

Run `supabase/migrations` on the project, add the `broadsheet` schema under **Settings → Data API → Exposed schemas**, and turn on **Authentication → Sign In / Up → Allow anonymous sign-ins**.

`pnpm check` runs the formatting, lint, type and test checks.
