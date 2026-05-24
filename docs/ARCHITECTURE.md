# Architecture

SunTrac is organized as a frontend-first dashboard. The current implementation uses simulated telemetry so the interface can be reviewed without requiring live hardware.

## Application Flow

```text
main.tsx
  -> App.tsx
    -> SunTracProvider
      -> React Router
        -> DashboardLayout
          -> Overview / Analytics / Comparison / Alerts / Settings
```

## Main Modules

- `app/context/SunTracContext.tsx`: central telemetry state, simulator loop, alert handling, relay state, and dashboard actions.
- `app/routes.tsx`: route definitions for the dashboard pages.
- `app/components/DashboardLayout.tsx`: responsive shell and navigation.
- `app/components/Overview.tsx`: primary system monitoring screen.
- `app/components/Settings.tsx`: simulator controls and MQTT configuration UI.
- `app/components/Analytics.tsx`: analytical charts and summary views.
- `app/components/Alerts.tsx`: alert review and event visibility.
- `app/components/Comparison.tsx`: comparative system views.

## Data Model

The dashboard currently models:

- Solar panel telemetry: voltage, current, temperature, irradiance, relay state
- Battery telemetry: voltage, current, temperature, state of charge, state of health
- Inverter telemetry: voltage, current, frequency, load, status
- Alert events: severity, title, message, timestamp, status
- Simulator inputs: irradiance, temperature, tilt, load, hotspot configuration

## Extension Path

The clean next step is to split the simulator and service layer:

```text
app/
  data/
    types.ts
    simulator.ts
  services/
    telemetryService.ts
    mqttService.ts
  context/
    SunTracContext.tsx
```

This would allow the same UI to use simulated data for demos or live data from an MQTT/backend source.
