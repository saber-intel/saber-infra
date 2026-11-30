# Saber Infra

[![CI](https://github.com/saber-intel/saber-infra/actions/workflows/ci.yml/badge.svg)](https://github.com/saber-intel/saber-infra/actions/workflows/ci.yml)
[![Periodical Signal Refresh](https://github.com/saber-intel/saber-infra/actions/workflows/signal-refresh.yml/badge.svg)](https://github.com/saber-intel/saber-infra/actions/workflows/signal-refresh.yml)
[![AI Recommendation Cron](https://github.com/saber-intel/saber-infra/actions/workflows/ai-cron.yml/badge.svg)](https://github.com/saber-intel/saber-infra/actions/workflows/ai-cron.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Intent-based job matching API: candidates and recruiters swipe, and identities stay hidden until both sides show interest.

**Live API:** [https://saber-api-backend.vercel.app](https://saber-api-backend.vercel.app)

## Run locally

Needs Node.js 18+, PostgreSQL, and Redis.

```bash
cp .env.example .env   # fill DATABASE_URL, JWT_SECRET, OAuth, Redis, etc.
npm install
npx prisma db push
npm run dev            # http://localhost:3000
```

Health check: `GET /health`.

## Stack

Express, TypeScript, Prisma, PostgreSQL (Neon), Redis (Upstash), Passport OAuth (Google / GitHub / LinkedIn), Vercel.

## Tests

```bash
npm test
```

CI runs the matching/scoring unit tests on every push and pull request.

## Docs

API notes and deeper architecture live in [`docs/`](docs/).

## License

MIT
