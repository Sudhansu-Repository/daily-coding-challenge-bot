<p align="center">
  <img src="docs/assets/banner.svg" alt="daily-coding-challenge-bot: posts one coding question a day and the answer the next day" width="100%">
</p>

<p align="center">
  <img alt="Open source" src="https://img.shields.io/badge/open_source-%E2%9D%A4-6d28d9?style=flat">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-7c3aed?style=flat"></a>
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-20+-339933?style=flat&logo=nodedotjs&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6?style=flat&logo=typescript&logoColor=white">
  <img alt="Stack" src="https://img.shields.io/badge/stack-express_%C2%B7_postgres_%C2%B7_react-2ea44f?style=flat">
  <img alt="Tests" src="https://img.shields.io/badge/tests-18_passing-34d399?style=flat">
  <br>
  <a href="https://github.com/euron-sde-team/daily-coding-challenge-bot/stargazers"><img alt="Star this repo" src="https://img.shields.io/github/stars/euron-sde-team/daily-coding-challenge-bot?style=social&label=Star%20this%20repo"></a>
  <a href="https://github.com/euron-sde-team/daily-coding-challenge-bot/issues"><img alt="Open issues" src="https://img.shields.io/github/issues/euron-sde-team/daily-coding-challenge-bot?style=flat&color=8b5cf6"></a>
  <a href="https://github.com/euron-sde-team/daily-coding-challenge-bot/pulls"><img alt="PRs welcome" src="https://img.shields.io/badge/PRs-welcome-34d399?style=flat"></a>
  <a href="https://euron.one/code-agent"><img alt="Built with Euron Code" src="https://img.shields.io/badge/built_with-Euron_Code-6d28d9?style=flat"></a>
</p>

<p align="center">
  <b><a href="#-quickstart">Quickstart</a></b> ·
  <b><a href="#-architecture">Architecture</a></b> ·
  <b><a href="#%EF%B8%8F-configuration">Configuration</a></b> ·
  <b><a href="#-api">API</a></b> ·
  <b><a href="#-web-app">Web app</a></b> ·
  <b><a href="#-tests">Tests</a></b>
</p>

**daily-coding-challenge-bot** posts **one coding question a day** and **the answer
the next day** to a Telegram chat or Discord channel. Every challenge ships with
hints, an explanation, complexity analysis and solution code. It runs entirely
locally in development: the default console notifier prints the posts, and
Telegram and Discord switch on only when you configure them — no external API keys
required to try it.

## ⚡ Quickstart

Requires Node.js 20+, Docker and npm 10+.

```bash
git clone https://github.com/euron-sde-team/daily-coding-challenge-bot.git
cd daily-coding-challenge-bot
npm install              # installs both workspaces
cp .env.example .env     # defaults work out of the box
npm run db:up            # starts postgres 16 in docker
npm run migrate --workspace packages/backend
npm run seed --workspace packages/backend
npm run dev --workspace packages/backend    # API on :3001
npm run dev --workspace packages/frontend   # web app on :5173
```

Open http://localhost:5173 — the question you trigger first shows up on the Today
page. To simulate a day passing without waiting for cron:

```bash
curl -X POST localhost:3001/api/schedule/next     # posts today's question
curl -X POST localhost:3001/api/schedule/answer   # posts yesterday's answer
```

With the default `NOTIFIERS=console`, both posts are printed in the backend logs.

## 🧭 Architecture

npm-workspaces monorepo:

```
daily-coding-challenge-bot/
├── docker-compose.yml        # postgres 16 for local development
├── packages/
│   ├── backend/              # express + typescript
│   │   ├── src/
│   │   │   ├── index.ts      # server entry, dotenv, graceful shutdown
│   │   │   ├── config.ts     # env validation (pure, testable)
│   │   │   ├── api.ts        # REST routes
│   │   │   ├── scheduler.ts  # node-cron jobs + manual triggers
│   │   │   ├── repo.ts       # postgres data access
│   │   │   ├── questions.ts  # built-in 10-question bank
│   │   │   ├── notifiers.ts  # console / telegram / discord
│   │   │   └── db/           # schema, migrate, seed, pool
│   │   └── test/             # node:test suite (18 tests)
│   └── frontend/             # react + typescript + tailwind + vite
└── .env.example
```

**The flow:** every day the cron job picks the next unposted question from the
database (round-robin by slug) and posts it with hints. The next day's job posts
the explanation, complexity and solution code for the challenge whose question was
posted most recently. Posted state lives in postgres, so restarts never
double-post.

## ⚙️ Configuration

All settings live in `.env` (see `.env.example`):

| Variable | Default | Meaning |
|----------|---------|---------|
| `PORT` | `3001` | Backend port |
| `DATABASE_URL` | local docker url | Postgres connection string |
| `QUESTION_CRON` | `0 9 * * *` | When the daily question is posted |
| `ANSWER_CRON` | `0 9 * * *` | When the previous answer is posted |
| `NOTIFIERS` | `console` | Comma list of `console`, `telegram`, `discord` |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | — | Required when `telegram` is enabled |
| `DISCORD_WEBHOOK_URL` | — | Required when `discord` is enabled |

To enable Telegram: create a bot with [@BotFather](https://t.me/BotFather), put the
token and your chat id in `.env`, set `NOTIFIERS=console,telegram`. For Discord,
create a channel webhook and set `NOTIFIERS=console,discord` with its URL. Values
are never logged.

## 🔌 API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Liveness probe |
| GET | `/api/today` | Latest posted question (+ answer once released) |
| GET | `/api/challenges?limit=&offset=` | Archive, newest first |
| GET | `/api/challenges/:slug` | One challenge |
| POST | `/api/schedule/next` | Post the next question now (409 when bank exhausted) |
| POST | `/api/schedule/answer` | Post the pending answer now |

Errors return JSON `{ "error": "..." }` with a proper status code (404 unknown
challenge, 409 nothing to post).

## 🖥️ Web app

Vite + React + TypeScript + Tailwind CSS v4. Two pages:

- **Today** (`/`) — the current challenge, its hints and, once released, the full
  answer with a syntax-ready code block.
- **Archive** (`/archive`) — every posted challenge, newest first.

The dev server proxies `/api` and `/health` to the backend, so there is no CORS
setup in development.

## 🖼️ Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/assets/screenshots/01-today.png" alt="Today page"><br><sub><b>Today.</b> The current challenge with difficulty and topic badges, numbered hints and — once the answer is released — the explanation, complexity and solution code.</sub></td>
    <td width="50%"><img src="docs/assets/screenshots/02-archive.png" alt="Archive page"><br><sub><b>Archive.</b> Every posted challenge, newest first, answers shown only after release.</sub></td>
  </tr>
</table>

## 🧪 Tests

```bash
npm test    # 18 tests, node:test + tsx, no test framework dependency
```

Covering config validation (defaults, notifier wiring, missing credentials),
message formatting (question/answer, hint numbering, missing answer), Discord
truncation and error handling, and the repository queries against a throwaway
postgres database created and dropped by the suite.

## ⏰ Scheduling

`node-cron` drives two jobs from `.env`: the question job picks the next unposted
challenge; the answer job releases the explanation for the most recent question.
Both mark state with idempotent `UPDATE`s, so a restart or a double trigger is
safe. `POST /api/schedule/next` and `/api/schedule/answer` run the same code paths
on demand.

<h3 align="center">Built with Euron Code</h3>

<p align="center">This repository was built with <b><a href="https://euron.one/code-agent">Euron Code</a></b>, the terminal coding agent for Euron students — from the people who build these platforms. If you like how this repository is built, come and see what we build with it.</p>

<p align="center">
  <a href="https://euron.one"><img src="https://img.shields.io/badge/Euron-learn_with_industry_experts-6d28d9?style=flat" alt="Euron"></a>
  <a href="https://www.instagram.com/euron_official"><img src="https://img.shields.io/badge/Instagram-E4405F?style=flat-square&logo=instagram&logoColor=white" alt="Instagram"></a>
  <a href="https://www.linkedin.com/company/euronone/posts/"><img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=flat-square&logo=linkedin&logoColor=white" alt="LinkedIn"></a>
  <a href="https://x.com/euron712"><img src="https://img.shields.io/badge/X-000000?style=flat-square&logo=x&logoColor=white" alt="X"></a>
  <a href="https://www.youtube.com/@Euron-official"><img src="https://img.shields.io/badge/YouTube-FF0000?style=flat-square&logo=youtube&logoColor=white" alt="YouTube"></a>
</p>

---

## 📚 Table of contents

- [Why daily-coding-challenge-bot](#daily-coding-challenge-bot)
- [Quickstart](#-quickstart)
- [Architecture](#-architecture)
- [Configuration](#%EF%B8%8F-configuration)
- [API](#-api)
- [Web app](#-web-app)
- [Screenshots](#-screenshots)
- [Tests](#-tests)
- [Scheduling](#-scheduling)
- [Contributing](#-contributing)
- [License](#-license)

## 🤝 Contributing

Issues and pull requests are welcome. Please run `npm test` and
`npm run build` before opening a PR — both must stay green.

## 📄 License

[MIT](LICENSE) © ENGAGESPHERE TECHNOLOGY PRIVATE LIMITED