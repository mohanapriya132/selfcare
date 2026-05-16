# FitTrack — Daily Wellness Tracker

Your personal weight loss & discipline tracker with AI-powered diet plans.

## Features
- 📊 **Dashboard** — Daily stats, progress rings, quick log
- 📝 **Daily Log** — Food, exercise, steps, water, measurements per date
- 🥗 **AI Diet Plan** — Claude AI generates your personalized full-day plan
- 📈 **Progress** — Weight charts, calorie/step history, goal tracker
- ✨ **Skin & Body** — Skincare routine checker, discipline tracker, body care guide

## Setup

### Local
Just open `index.html` in any browser. No server needed.

### Vercel Deploy
1. Drag the `fittrack` folder to [vercel.com/new](https://vercel.com/new)
2. Set **Framework**: Other
3. Deploy! That's it.

### Anthropic API Key
- Get your key from [console.anthropic.com](https://console.anthropic.com)
- Enter it during onboarding setup
- Your key is stored **only in your browser's localStorage** — never sent anywhere except Anthropic's API

## Data Storage
All data is stored in **localStorage** — no database, no server, no account needed.
Data persists across sessions on the same browser.

## Pages
- `index.html` — Onboarding / Setup
- `dashboard.html` — Main daily tracker
- `log.html` — Detailed daily log with date navigation
- `diet.html` — AI diet plan generator
- `progress.html` — Charts & progress history
- `skincare.html` — Skin & body discipline
