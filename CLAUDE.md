# E2E Test Generator - Project Context

## Overview
Chrome extension + Next.js backend that generates Playwright E2E test code from natural language descriptions using a local Ollama LLM.

## Repository
https://github.com/SijfWillem/e2etest.git

## Tech Stack
- **Backend:** Next.js 16 (App Router), Prisma 5 (SQLite), ollama-js
- **Extension:** Chrome Manifest V3, Vanilla JavaScript

## Project Structure
```
e2e-test-generator/
├── backend/                    # Next.js API server
│   ├── app/api/
│   │   ├── projects/          # Project CRUD
│   │   ├── generate/          # Ollama test generation
│   │   └── tests/             # Test save endpoint
│   ├── lib/
│   │   ├── db.ts              # Prisma client
│   │   └── ollama.ts          # Ollama integration
│   ├── middleware.ts          # CORS
│   └── prisma/schema.prisma   # Database schema
│
├── extension/                  # Chrome extension
│   ├── manifest.json
│   ├── background.js          # Screenshot capture
│   ├── content.js             # DOM extraction
│   └── popup/                 # Extension UI
│
└── README.md
```

## API Endpoints
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET/POST | `/api/projects` | List & create projects |
| GET/PUT/DELETE | `/api/projects/[id]` | Single project CRUD |
| GET | `/api/projects/[id]/tests` | List tests for project |
| POST | `/api/generate` | Generate test via Ollama |
| POST | `/api/tests/[id]/save` | Save test to file |

## Development Commands
```bash
# Backend
cd backend
npm install
npx prisma generate
npx prisma db push
npm run dev

# Ollama (required for generation)
ollama serve
ollama pull codellama:13b  # or other model
```

## Key Files to Edit
- `backend/lib/ollama.ts` - Change default model (line 21)
- `backend/prisma/schema.prisma` - Database schema
- `extension/popup/popup.js` - Extension logic

## Notes
- Prisma 5 used (not 7) for compatibility with Next.js 16
- Default Ollama model: `codellama:13b` (can be changed)
- Extension requires loading as unpacked in Chrome developer mode
