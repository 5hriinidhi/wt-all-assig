# World Clock Dashboard

React + Vite dashboard with analog & digital clocks, world time zones, alarms, a stopwatch and UI controls.

## Run
```
npm install
npm run dev
```

## Features
- Analog clock (smooth hands) and digital clock for local time
- Time zone manager: add/remove cities, offset from local time, day/night indicator
- Alarms: add, toggle, delete, snooze, audible beep (persisted in localStorage)
- Stopwatch with laps
- Controls: dark/light theme, 12/24-hour format, show/hide seconds
- Single shared timer (aligned to the second) for performance; components are memoized
- Responsive grid layout

## Structure
```
src/
  App.jsx, App.css, index.css, main.jsx
  components/  AnalogClock, DigitalClock, TimeZoneManager, AlarmManager, Stopwatch, Controls
  hooks/       useNow, useLocalStorage
  utils/       time.js
```
