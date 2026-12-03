# HKPA Roaster

A responsive role-aware maritime pilot operations demo built with React, TypeScript, Vite, and shadcn-style UI primitives.

## Features

- Role-based login for Pilot, Admin, and Operator
- Personal pilot details
- Date-filterable credit activity with 7-day, 1-month, and 2-month presets
- Leave request validation (2-hour minimum, 6-hour advance notice)
- Own-credit transfers with immutable workspace transfer history
- Live queue overview
- Qualified-pilot assignment transfers
- Personal and workspace-wide assignment views
- Responsive mobile navigation and role dashboards

## Run locally

Install Node.js 20 or newer, then run:

```sh
npm install
npm run dev
```

Production build:

```sh
npm run build
```

The login is a demo-only workflow. Choose any role and use the prefilled credentials; data lives in browser memory and resets when the page reloads.
