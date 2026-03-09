# SmartCart

**AI-powered shopping assistant for smart grocery planning**

![Python](https://img.shields.io/badge/Python-3.13-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white)
![Strawberry GraphQL](https://img.shields.io/badge/Strawberry_GraphQL-0.281-E10098?logo=graphql&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![PostGIS](https://img.shields.io/badge/PostGIS-3.4-4E8C2F)
![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)
![Gemini](https://img.shields.io/badge/Gemini_AI-2.5-4285F4?logo=google&logoColor=white)

SmartCart is an AI-driven grocery shopping assistant that uses Google Gemini with function-calling tools to help users find products, compare prices across Serbian supermarket chains, and build optimized shopping plans — all through a natural language chat interface.

## Architecture

```mermaid
graph LR
    Client["Next.js Client"] -->|GraphQL / WebSocket| API["FastAPI + Strawberry"]
    API --> DB["PostgreSQL + PostGIS"]
    API --> Cache["Redis"]
    API --> Storage["MinIO (S3)"]
    API -->|Function Calling| AI["Gemini AI"]
    AI -->|Tool Loop| API
```

## Features

- **AI Shopping Chat** — Natural language interface powered by Gemini AI with function-calling tools (up to 15 tool-use iterations per message)
- **Multi-Store Price Comparison** — Compare prices across Serbian supermarket chains (Lidl, Maxi, Idea, Delhaize, Univerexport)
- **Smart Cart Optimization** — Choose between cheapest-per-item (multi-store) or single-store convenience strategies
- **Geospatial Store Finder** — Find nearest store locations using PostGIS proximity queries with OpenStreetMap data
- **Product Catalog** — Searchable product database with EAN barcodes, categories, images, and price tracking
- **Real-time Chat** — WebSocket-powered AI conversation with streaming thinking indicators
- **i18n Support** — English and Serbian language support
- **Google OAuth** — Authentication alongside email/password signup
- **Mobile-Ready** — Capacitor integration for native iOS/Android builds

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | Next.js 16, React 19, TypeScript, Apollo Client, Zustand, Tailwind CSS 4, shadcn/ui, i18next |
| **Backend** | FastAPI, Strawberry GraphQL, SQLAlchemy 2.0 (async), Alembic, GeoAlchemy2, Pydantic |
| **AI** | Google Gemini 2.5 with function calling (11 tool declarations) |
| **Database** | PostgreSQL 16 + PostGIS 3.4, Redis 7 |
| **Storage** | MinIO (S3-compatible) for product images |
| **Auth** | JWT (access + refresh tokens), Google OAuth 2.0, bcrypt |
| **DevOps** | Docker, Docker Compose |

## Screenshots

> _Screenshots coming soon_

## Getting Started

### Prerequisites

- Python 3.13+ with [uv](https://docs.astral.sh/uv/)
- Node.js 18+
- Docker & Docker Compose
- Google Gemini API key

### 1. Start infrastructure

```bash
docker compose up -d
```

This starts PostgreSQL (with PostGIS), Redis, and MinIO.

### 2. Backend setup

```bash
cd backend
cp .env.example .env
# Fill in your secrets (especially GEMINI__API_KEY)

uv sync
uv run migrate upgrade head
uv run seed              # Load product catalog
uv run load_stores       # Load store locations from OpenStreetMap
uv run server --reload
```

The GraphQL API will be available at `http://localhost:8000/graphql`.

### 3. Frontend setup

```bash
cd frontend
cp .env.example .env

npm install
npm run dev
```

The app will be available at `http://localhost:3000`.

## API Overview

The API is a single GraphQL endpoint with queries, mutations, and subscriptions.

**Key operations:**

| Domain | Operations |
|--------|-----------|
| **Auth** | `register`, `login`, `googleAuth`, `refreshTokens` |
| **AI Chat** | `sendChatMessage` (triggers Gemini tool-use loop) |
| **Products** | `searchProducts`, `getCategories`, `likeProduct` |
| **Shopping** | `addToCart`, `removeFromCart`, `getShoppingList` |
| **Stores** | `getNearbyStores`, `getStoreChains` |
| **Pricing** | `getPriceOffers`, `comparePrices` |
| **Chat** | `getChatThreads`, `onNewMessage` (subscription) |

## How the AI Works

SmartCart uses Gemini's function-calling capability in a tool-use loop:

1. User sends a message (e.g., _"I want to make lasagna"_)
2. Gemini analyzes the request and calls tools like `search_products("lasagna sheets")`
3. Backend executes the tool, returns results to Gemini
4. Gemini may call more tools (up to 15 iterations) to gather complete information
5. Final response includes product suggestions with prices from multiple stores

## Project Structure

```
smartcart/
├── docker-compose.yml          # Local dev infrastructure
├── backend/
│   ├── app/
│   │   ├── config/             # Pydantic settings
│   │   ├── models/             # SQLAlchemy ORM (products, stores, pricing, chats)
│   │   ├── repositories/       # Data access layer
│   │   ├── services/
│   │   │   ├── ai_service.py   # Gemini integration with tool loop
│   │   │   ├── ai_tools.py     # 11 function-calling tool declarations
│   │   │   └── ...             # Auth, products, pricing, stores
│   │   ├── graphql/
│   │   │   ├── mutations/      # Including AI chat mutations
│   │   │   ├── queries/
│   │   │   ├── subscriptions/  # WebSocket real-time
│   │   │   └── schema.py
│   │   └── utils/              # Auth, geo, MinIO, logging
│   ├── alembic/                # Database migrations
│   ├── scripts/seed/           # Product catalog seeding
│   ├── Dockerfile
│   └── pyproject.toml
└── frontend/
    ├── src/
    │   ├── app/                # Next.js App Router pages
    │   ├── features/
    │   │   ├── shopping/       # AI chat, cart, product UI
    │   │   ├── auth/           # Login/signup
    │   │   └── settings/
    │   └── shared/             # Apollo client, stores, i18n, hooks
    └── package.json
```
