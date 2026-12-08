# Daylight

A calm planner for your goals, schedule and habits. This React app is built from the
**Daylight** design in Claude Design (`Daylight.dc.html`), with the same layout, colours,
type (Figtree), icons and behaviour.

## Run locally

1. Install Node.js (LTS).
2. In this folder, run:

```bash
npm install
npm run dev
```

3. Open the URL Vite prints (usually http://localhost:5173).

On a phone-sized screen the app fills the screen. On a larger screen it shows inside a
phone-shaped frame, as in the design.

## Build

```bash
npm run build     # production build into dist/
npm run preview   # serve the build locally
```

## What's in it

- **Goals**: the next thing to do (Start / Finish), recent wins, today's progress and habit
  ring, countdown, reminders, upcoming deadlines, little wins, quick add
- **Calendar**: month grid with category dots, category filters, the day's agenda, a note
  for each day, a month overview and important dates
- **Schedule**: a week strip and the day split into Morning, Afternoon, Evening and Night
- **Habits**: today's ring, best streak, monthly consistency, a week grid and daily check-ins
- **Profile**: name, monthly wrapped, personal goals, a monthly reflection, categories
  (rename, recolour, add), three themes, notification preferences, and backup export and import
- Bottom sheets to add, view and edit activities and habits, with **Undo** after deleting

## Project structure

```
src/
  main.jsx              entry point
  App.jsx               app state, actions, phone frame, nav pill and bottom bar
  data.js               categories, periods, themes, sample data, data validation and migration
  lib/dates.js          date helpers (local YYYY-MM-DD strings)
  lib/stats.js          streaks, consistency, the next activity, monthly wrapped
  lib/hooks.js          usePersistentState, useNow, useViewport, useEscape, newId
  components/Icon.jsx   the design's icon set
  components/ui.jsx     shared pieces (Sheet, Toast, CheckButton, Ring, CategoryChips…)
  components/sheets.jsx activity, detail, habit and monthly-wrapped sheets
  pages/                Goals, Calendar, Schedule, Habits, Profile
  styles.css            all styles, using the design's exact values
```

## Install on a phone

Daylight is an installable web app (PWA). Open the deployed link, then:

- **Android (Chrome):** menu ⋮ → **Install app** / **Add to Home screen**
- **iPhone (Safari):** Share → **Add to Home Screen**

It then opens full screen with its own icon, and keeps working offline after the first visit.
The PWA files are `public/manifest.webmanifest`, `public/sw.js` and `public/icons/`.
After changing `sw.js`, bump its `CACHE` name so phones pick up the new version.

## Notes

- Data is saved in this browser (`localStorage`, key `daylight.v1`) and checked when it
  loads. Use **Profile → Export backup** to keep a copy.
- Data from the earlier version of this app (`daylight_tasks`, `daylight_habits`) is carried
  over automatically the first time this version runs.
- Notification switches are saved as preferences only. There is no backend to send them yet.
