# SunTrac

SunTrac is a solar energy monitoring dashboard built with React, TypeScript, Vite, Tailwind CSS, and Recharts. It presents live system metrics, simulated telemetry, anomaly alerts, relay states, and health views in a recruiter-friendly web interface.

The public repository focuses on the application layer and intentionally excludes private research notes, project explanation documents, hardware diagrams, and other confidential material.

## Live Dashboard

Open the dashboard in your browser:

https://samsharma-1.github.io/SunTrac/

## Highlights

- Real-time dashboard for panel, battery, inverter, load, temperature, and efficiency metrics
- Interactive simulator for solar irradiance, ambient temperature, tilt angle, load demand, and hotspot conditions
- Alert center for fault, weather, battery, inverter, and relay status events
- Comparison and analytics screens for reviewing energy behavior
- Responsive layout for desktop and mobile presentation
- One-click Windows launcher for quick demos
- Privacy-safe repository structure for public review

## Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Recharts
- React Router
- Lucide React icons
- Radix UI based component primitives

## Quick Start

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

On Windows, you can also double-click:

```text
Launch SunTrac.bat
```

## Available Scripts

```bash
npm run dev        # start local development server
npm run build      # create production build
npm run preview    # preview production build
npm run typecheck  # run TypeScript validation
```

## Project Structure

```text
SunTrac/
  app/
    App.tsx
    main.tsx
    routes.tsx
    context/
      SunTracContext.tsx
    components/
      DashboardLayout.tsx
      Overview.tsx
      Analytics.tsx
      Alerts.tsx
      Comparison.tsx
      Settings.tsx
      ui/
  styles/
    index.css
    theme.css
    tailwind.css
    fonts.css
  index.html
  package.json
  vite.config.ts
  Launch SunTrac.bat
```

## Current Scope

This version runs as a frontend dashboard with simulated telemetry. It is suitable for demos, UI review, and extension toward real IoT data pipelines.

Planned integration points:

- MQTT telemetry ingestion
- Backend API for historical data
- Database-backed event and sensor logs
- Hardware confirmation for relay commands

## Privacy Boundary

The repository does not include confidential documents such as detailed project explanations, internal notes, private PDFs, circuit references, presentations, generated archives, or environment files.

## Build Verification

The app is expected to pass:

```bash
npm run build
```

## License

This project is available for portfolio and academic review. See [LICENSE](LICENSE).
