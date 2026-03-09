# Mushee Flow Clean

A clean restart of Mushee Flow for Vercel testing.

## What it includes
- Next.js app router
- `/demo` page
- Gemini-powered summarize / rewrite / generate flow
- local demo settlement log
- no wallet dependency required for testing

## Environment variables
Create `.env.local`:

```bash
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-1.5-flash
YELLOW_MODE=demo
NEXT_PUBLIC_MUSHEE_TREASURY_ADDRESS=0xD39De9c7A852252863F5f9C1FA32E97472230fd4
```

## Local run
```bash
npm install
npm run dev
```

## Vercel
Add the same variables in Vercel Project Settings → Environment Variables, then deploy.
