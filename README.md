# Sales & Revenue Analysis Dashboard

An interactive web-based Sales & Revenue Analysis Dashboard built with React, Vite, Chart.js, and SheetJS (`xlsx`).

## Key Features

- **Import Data from Excel, CSV, JSON, or Database**:
  - Drag-and-drop `.xlsx`, `.xls`, `.csv`, `.tsv`, or `.json` files with automatic column detection.
  - Built-in SQL `WHERE` query runner and REST JSON endpoint connector.
  - Downloadable sample CSV template (`public/sample-sales-data.csv`) and two built-in realistic 2026 sample datasets.
- **KPI Tracking**:
  - Total Revenue, Gross Profit & Margin %, Total Sales (Units), Average Order Value (AOV), and Order Count with period-over-period growth deltas.
- **Interactive Charts & Cross-Filtering**:
  - Revenue & Profit Trends (Area / Bar toggle + Week / Month / Quarter granularity).
  - Top-Performing Products (Top 5 / 6 / 10 toggle + click bar to cross-filter).
  - Category Share Doughnut (click slice to filter by category).
  - Regional Revenue & Margin comparison (click bar to filter by region).
- **Interactive Slicers**:
  - Date range picker, quick period presets (`All 2026`, `Q1`–`Q4`, `H2`), live search, and multi-select Region, Category, Sales Channel, and Customer Segment slicers.
- **Business Insights & Export**:
  - Dynamic insights summary, sortable Product Performance & Order Ledger tables, CSV export, print layout, and Light/Dark mode.

## Local Development

```bash
npm install
npm run dev
```

## Build & Deploy (for your public output link)

```bash
npm run build
```

Push this folder to a GitHub repository and import it on **Vercel** or **Netlify** (or deploy `dist/` via GitHub Pages) to generate a live public URL.
