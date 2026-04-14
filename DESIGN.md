# RansomShield SOC — Design Brief

## Purpose
Real-time ransomware detection dashboard for security operations teams. High-stress monitoring environment requiring instant visual recognition of threat severity and active detection states.

## Tone
Industrial cybersecurity. Uncompromising contrast, cold technical precision, aggressive alert visibility. Every pixel signals vigilance and technical authority — not playful, not corporate-bland.

## Palette

| Token | OKLCH | Usage |
|-------|-------|-------|
| **background** | `0.08 0 0` | Page background — near-black navy |
| **primary** | `0.72 0.22 142` | Neon green; text, metrics, active states, positive signals |
| **destructive** | `0.57 0.24 22` | Hot red; critical alerts, threat indicators, danger |
| **secondary** | `0.75 0.17 250` | Cool blue; info data, network signals, secondary metrics |
| **chart-warning** | `0.78 0.20 95` | Amber; medium severity, warnings |
| **card** | `0.12 0 0` | Panel backgrounds — elevated from base |
| **border** | `0.20 0.04 250` | Subtle blue-tinted borders |
| **muted-foreground** | `0.62 0 0` | Dimmed text for secondary info |

## Typography

| Layer | Font | Use |
|-------|------|-----|
| **Display** | Geist Mono | Dashboard headers, metric labels, real-time values |
| **Body** | General Sans | UI labels, descriptions, sidebar text |
| **Mono** | JetBrains Mono | Logs, API calls, file paths, entropy data, technical values |

## Elevation & Depth
Card-based panels with `0.12` lightness, `1px` borders in muted border color. Critical/active panels: inset glow border (`1px primary @ 60%`) + soft outer glow (`12px primary @ 40%`). Flat structure — no shadows except glows on alerts.

## Structural Zones

| Zone | Treatment |
|------|-----------|
| **Header** | `bg-card` with `border-b border-border`, sidebar integration |
| **Sidebar** | `bg-card`, neon green active indicator, monospace metric labels |
| **Content Grid** | `bg-background`, card panels with `border-border`, gutter spacing `1.5rem` |
| **Alert Panel** | `bg-card` + `glow-red` when critical, `border-destructive`, priority placement |
| **Log Panel** | `bg-card`, monospace text, vertical scroll, subtle alternating row tint |
| **Footer** | `bg-muted/20`, `border-t border-border`, optional status indicators |

## Spacing & Rhythm
Dense information grid: `0.5rem` (4px) card padding, `1rem` gaps between panels, `0.75rem` section margins. Monospace line-height: `1.6` for readability in logs. Metric value: `2xl` display font, `1.5rem` line-height.

## Component Patterns
- **Metrics**: `text-metric` class (monospace, large, primary green) with label above in muted text
- **Alerts**: `glow-red` border + red text, left red accent bar, timestamp in monospace
- **Data Rows**: alternating `bg-muted/5`, hover `bg-muted/10`, left border `2px` for active rows
- **Buttons**: primary = `bg-primary text-background`, secondary = `border border-primary text-primary`, no-shadow variant for log-like data displays

## Motion
- **Active states**: `transition-smooth` (0.3s) on color + glow changes
- **Alerts**: `animate-pulse` subtle fade (2s cycle) for critical indicators
- **Data flow**: `animate-data-flow` left-to-right sweep for live metric updates (2s, resets)
- No page transitions — dashboard is persistent, real-time refresh every 4 seconds

## Signature Detail
Glowing accent borders on live/critical elements. Green-on-black primary palette borrowed from classic terminal aesthetics but refined through OKLCH for readability. High contrast (`min 0.7` L difference) ensures fatigue-free monitoring.

## Constraints
- Min. border-radius: `0.25rem` (4px corners max) — technical, sharp edges
- No decorative gradients or blur effects
- Chart colors: green primary, red danger, amber warning, blue info
- Monospace font for all numerical data, timestamps, file paths, API endpoints
- All interactive feedback via color/glow, never via scale or blur
