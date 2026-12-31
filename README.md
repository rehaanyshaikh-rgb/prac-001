# AgentCheck — AI Agent Reliability Testing Platform

> **Vision:** Make testing and evaluating AI agents as systematic, repeatable, and trustworthy as testing traditional software.

AgentCheck is a front-end prototype for an **AI Agent Reliability Testing Platform**. It lets developers connect an AI agent, generate realistic test scenarios, inspect execution traces, and review plain-English reliability reports explaining what broke and how to fix it.

---

## Features

- **Overview Dashboard:** High-contrast hero, animated KPI scorecards (`Reliability Score`, `Scenarios Passed`, `Failures Found`, `Avg Latency`), animated 3-step testing pipeline (`Your AI Agent → Mock Sandbox → Evaluator`), and top actionable failures.
- **Agents View:** Switch between built-in demo agents (`Order Support Agent v2.4`, `v1.9`, and `IT Helpdesk Copilot`) or connect a new agent via the **Connect an AI Agent** modal.
- **Test Suites View:** Searchable, filterable scenarios across 7 categories (`Happy Path`, `Instructions`, `Tool Usage`, `Ambiguity`, `Fault Tolerance`, `Edge Cases`, `Safety`), live simulated suite execution with progress indicator, and 1-click **Auto-Generate Test**.
- **Reliability Report View:** Overall reliability score, category pass-rate bars, failure mode breakdown, regression check (`v1.9 → v2.4`), prioritized fix recommendations, and working **Export Markdown / JSON** downloads.
- **Trace Inspector Drawer:** Slide-over panel showing plain-English failure explanations, copyable suggested fixes, automated check results, and a step-by-step execution trace highlighting flagged errors and injected faults.

---

## Design System

- **Primary Colors:** Pure Black (`#000000`) dominant canvas with `#0d0d0f` elevated surfaces and crisp Pure White (`#FFFFFF`) ink & primary CTAs.
- **Functional Accents:** **Signal Blue (`#3B82F6`)** for active runs, passed checks, and AI trace steps; **Signal Red (`#EF4444`)** for failures, policy violations, and critical alerts.
- **Interactive Motion:** Tactile shimmer CTAs, mouse-tracking spotlight cards, animated number tickers, sliding pill navigation tabs, and live beam pipeline indicators powered by **Framer Motion** and **Tailwind CSS v4**.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4 (`Inter` + `JetBrains Mono`)
- **Animations & Icons:** Framer Motion, Lucide React
- **State:** Client-side React state with realistic mock data (`src/lib/mock-data.ts`)

---

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> **Note for Windows PowerShell:** If `npm` is blocked by execution policy, use `npm.cmd install` and `npm.cmd run dev`.

---

## Production Build

```bash
npm run build
npm run start
```

---

## Project Structure

```text
src/
├── app/
│   ├── globals.css              # Design tokens, dot-grid, shimmer & beam animations
│   ├── layout.tsx               # Root layout, fonts (Inter & JetBrains Mono)
│   └── page.tsx                 # Main app views: Overview, Agents, Test Suites, Report
├── components/
│   ├── ui/
│   │   └── motion-primitives.tsx # SpotlightCard, InteractiveButton, NumberTicker, AnimatedTabs, AnimatedBeamFlow, StatusBadge
│   ├── AddAgentModal.tsx        # Modal to register a new AI agent
│   └── TraceDrawer.tsx          # Slide-over Trace Inspector & fix suggestions
└── lib/
    ├── mock-data.ts             # Demo agents, scenarios, traces, categories & failure modes
    └── utils.ts                 # Class name helper (clsx + tailwind-merge)
```

---

## Roadmap (Next Steps)

- Connect real backend API routes & persistent database (PostgreSQL / SQLite)
- Integrate live LLM-as-a-Judge providers (Gemini, OpenAI, Anthropic)
- Add real HTTP webhook execution adapter with sandboxed tool mocking & fault injection
- Enable GitHub Actions CI/CD regression checks on pull requests
