# Task Manager Frontend

The frontend is a React, TypeScript, and Vite application. It connects to the
NestJS API and provides task management, reminders, and AI-assisted task
planning.

## Setup

Requirements: Node.js and pnpm.

From the repository root:

```bash
cd frontend
pnpm install
cp .env.example .env
pnpm run dev
```

Open the URL printed by Vite. The default API origin is
`http://localhost:3000`; set it in `frontend/.env` if your backend runs
elsewhere:

```env
VITE_API_URL=http://localhost:3000
```

Start the backend separately. Its `FRONTEND_URL` must match the browser origin
exactly, including the hostname (`localhost` and `127.0.0.1` are different
origins).

## Features

- Sign up, sign in, and protected task pages
- Create, edit, filter, complete, delete, and restore tasks
- In-app due-date reminders
- AI task suggestions that can be reviewed and edited before saving

## Commands

```bash
pnpm run dev      # Start the development server
pnpm run build    # Type-check and create a production build
pnpm run lint     # Run ESLint
pnpm run preview  # Preview the production build locally
```

For production, set `VITE_API_URL` to the public API origin before building.
Vite embeds `VITE_*` values into the client bundle, so never put API keys or
other secrets in frontend environment variables. Configure the Gemini key on
the backend instead.
