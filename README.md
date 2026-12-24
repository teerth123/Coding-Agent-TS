# Coding Agent TS

A TypeScript coding agent you can start from a browser and check later. It runs an LLM tool-calling loop over OpenRouter, executes commands in isolated E2B sandboxes, and works with GitHub.

[![Demo video](https://img.youtube.com/vi/_1hOEQKEsas/hqdefault.jpg)](https://www.youtube.com/watch?v=_1hOEQKEsas)

Watch the demo: https://www.youtube.com/watch?v=_1hOEQKEsas

## Architecture

![Architecture](docs/architecture.png)

1. The user sends a prompt from the Next.js frontend.
2. The Express backend saves the run to Postgres and puts a job on a BullMQ queue (Upstash Redis).
3. A separate worker takes the job and runs the agent loop.
4. The agent calls the LLM through OpenRouter and runs its tools: bash, file read/write/edit, GitHub, and subagents.
5. Commands run inside an E2B sandbox, so the agent never touches the host machine.
6. Every message is saved as it happens, so a session can resume with its full history.

## Features

- **Tool-calling loop** with bash, file read/write/edit, a GitHub tool (clone, pull, branch, commit, push, pull requests, issues), and a subagent tool.
- **Subagents with a depth limit of 5.** The depth is tracked and enforced on the server, so the model cannot change it through its tool arguments.
- **Async runs.** The API returns right away with a run ID, and the worker does the work. The frontend polls the run status.
- **Sessions.** Each user sees only their own sessions and runs.
- **Side questions.** `/btw` asks a quick question about a session with a single LLM call, without interrupting the running agent.
- **Postgres persistence** through Prisma v8, with a message log per session.

## Stack

- **Backend:** Bun, Express 5, Prisma v8 (PostgreSQL), BullMQ, Upstash Redis, JWT, bcrypt
- **Agent:** OpenRouter SDK, E2B code interpreter sandbox, GitHub REST API
- **Frontend:** Next.js 16, React 19, Tailwind CSS, axios

## Running it locally

The three parts run as separate processes.

**Backend API** (port 5000), from `backend/`:

```bash
bun index.ts
```

**Worker** (processes the agent runs), from `backend/` in a second terminal:

```bash
bun src/workers/worker.ts
```

**Frontend** (port 3000), from `frontend/`:

```bash
npx next dev -p 3000
```

### Environment variables

Set these in `backend/.env`. Never commit this file.

| Variable | Used for |
|---|---|
| `DATABASE_URL` | Postgres connection string |
| `REDIS_URL` | Upstash Redis (`rediss://`) for the job queue |
| `UPSTASH_REDIS_PASSWORD` | Upstash Redis password |
| `OPENROUTER_API_KEY` | LLM calls |
| `E2B_API_KEY` | Sandboxes |
| `GITHUB_PAT` | Fine-grained GitHub token for clone, push, and PRs |
| `JWTSecret` | Signing and checking login tokens |

## Known limitations

- **One sandbox per worker process.** Every run in a process shares one sandbox, so a process runs one job at a time. Per-session sandboxes are planned.
- **Streaming and Redis chat history are planned, not built.** Responses arrive when a run finishes, and history lives in Postgres.
- **No rate limits yet,** so one account can start many runs.

## Project layout

- `backend/`: API routes, the queue, the worker, and the Prisma schema
- `Agent/`: the agent loop, tools, and sandbox setup
- `frontend/`: the chat UI
- `docs/`: diagrams
