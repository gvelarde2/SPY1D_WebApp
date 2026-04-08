# IRIC Sustainment Portfolio Management Web App

A portfolio management and decision-support tool for tracking R&D projects through their full lifecycle — from technology gap identification through project closure and transition to steady-state operations.

## Overview

IRIC (Integrated Resource Innovation Center) provides subject matter experts (SMEs) and portfolio managers a structured workflow to document, triage, propose, execute, and close out R&D sustainment projects across four technical domains: **Antenna**, **Signal Processor**, **Transmitter**, and **Facilities**.

## Features

- **Portfolio Command Center** — Executive dashboard with project health (Stoplight: Green/Yellow/Red), FTE utilization, budget burn, and critical alerts
- **SME Dashboard** — Personal workspace for subject matter experts to manage their assigned work
- **Project Funnel** — Pipeline view tracking projects across all lifecycle phases
- **Gap Archives** — Historical record of documented technology gaps
- **10-Form Workflow** — Structured data capture across four project phases:

| Phase | Forms | Purpose |
|-------|-------|---------|
| 1 – Fact-Finding | 1–3 | Document known issues, gap narratives, and urgent triage items |
| 2 – Proposals | 4–5 | Project proposals and executive concurrence memos |
| 3 – Execution | 6–8 | Resource allocation, stoplight status reports, corrective action plans |
| 4 – Closure | 9–10 | GRB close-out and triage-to-steady-state transition plans |

## Tech Stack

| Layer | Technology |
|-------|-----------|
| UI Framework | React 18 + TypeScript |
| Build Tool | Vite 5 |
| Routing | React Router DOM 6 |
| State Management | Zustand 5 (with localStorage persistence) |
| Unique IDs | UUID 10 |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- npm (included with Node.js)

### Installation

```bash
cd Project_Folder_Draft_0/iric-web-app
npm install
```

### Development

```bash
npm run dev
```

Opens the app at `http://localhost:5173` with hot module replacement.

### Production Build

```bash
npm run build       # compiles TypeScript and bundles with Vite
npm run preview     # serves the production build locally
```

## Project Structure

```
Project_Folder_Draft_0/
├── Context/                        # Planning documents and UI mockups
│   ├── Web App Planning/           # HTML design drafts
│   └── Forms and Templates.../    # Supporting artifacts
└── iric-web-app/                  # React application
    ├── index.html
    ├── src/
    │   ├── App.tsx                 # Router and route definitions
    │   ├── main.tsx                # React DOM entry point
    │   ├── index.css               # Global styles and CSS variables
    │   ├── types/index.ts          # All TypeScript interfaces
    │   ├── store/useStore.ts       # Zustand global state
    │   ├── seed/seedData.ts        # Demo/seed data
    │   ├── components/
    │   │   ├── layout/             # AppShell, Sidebar
    │   │   └── shared/             # StatusBadge, HorizonScoring, StopRule, etc.
    │   └── pages/
    │       ├── CommandCenter.tsx
    │       ├── SMEDashboard.tsx
    │       ├── ProjectFunnel.tsx
    │       ├── GapArchives.tsx
    │       ├── FormListPage.tsx
    │       └── forms/              # Form1.tsx – Form10.tsx
    ├── package.json
    ├── tsconfig.json
    └── vite.config.ts
```

## Role-Based Views

The app supports two roles, toggled via the sidebar:

- **Portfolio Manager** — Full access to all dashboards, forms, and reporting
- **SME** — Focused view on domain-specific work items and form submissions

## Data Persistence

All form data is stored client-side via `localStorage` using Zustand's persistence middleware. No backend or database is required to run the application.
