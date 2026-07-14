# InsightBoard

A modern BI dashboarding tool built with React, Vite, and Plotly. Create interactive dashboards from your own data without writing a single line of SQL.

## Tech Stack

- **React 19** + Vite — fast, modern front-end tooling
- **Plotly** (`react-plotly.js`) — all charts
- **Zustand** — state management
- **Tailwind CSS v4** — styling
- **react-grid-layout** — drag & resize dashboard grids
- **PapaParse** — client-side CSV parsing
- **react-router-dom v7** — routing

## Getting Started

```bash
npm install
npm run dev
```

## Features

- Drag-and-drop dashboard builder
- Plain-English chart configuration ("Show me Revenue by Region as a Bar chart")
- CSV upload with automatic column detection
- Client-side only — your data never leaves the browser
- Sample sales dataset included (no setup needed)
