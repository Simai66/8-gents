# 8-GENTS — AI Agent Platform

Deploy and chat with specialized AI agents. Each agent has unique skills, personality, and purpose.

## Agents

- **ALPHA-7** — Data Analyst: วิเคราะห์ข้อมูลและ insight
- **NEXUS** — Strategist: วางกลยุทธ์และแก้ปัญหาซับซ้อน  
- **VOLT-X** — Code Master: เขียนโค้ดและ debug
- **ORACLE** — Research AI: ค้นคว้าและเขียนรายงาน

## Setup

1. Clone this repo
2. `npm install`
3. Copy `.env.example` to `.env.local` and add your Anthropic API key
4. `npm run dev`

## Deploy to Vercel

1. Push to GitHub
2. Import to Vercel
3. Add `ANTHROPIC_API_KEY` in Environment Variables
4. Deploy!

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Anthropic claude-sonnet-4
- Retro terminal CSS (VT323 + Share Tech Mono)
