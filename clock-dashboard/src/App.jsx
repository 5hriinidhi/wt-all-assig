import { useEffect } from "react";
import "./App.css";

import useNow from "./hooks/useNow";
import useLocalStorage from "./hooks/useLocalStorage";
import { LOCAL_TZ } from "./utils/time";

import DigitalClock from "./components/DigitalClock";
import AnalogClock from "./components/AnalogClock";
import Stopwatch from "./components/Stopwatch";
import TimeZoneManager from "./components/TimeZoneManager";
import AlarmManager from "./components/AlarmManager";
import Controls from "./components/Controls";

function App() {
  const now = useNow();
  const [settings, setSettings] = useLocalStorage("settings", {
    theme: "dark",
    hour12: false,
    seconds: true,
  });
  const [zones, setZones] = useLocalStorage("zones", [
    "America/New_York",
    "Europe/London",
    "Asia/Tokyo",
  ]);

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
  }, [settings.theme]);

  return (
    <div className="container">
      <header className="header">
        <h1>World Clock Dashboard</h1>
        <Controls settings={settings} onChange={setSettings} />
      </header>

      <div className="grid">
        <DigitalClock now={now} hour12={settings.hour12} seconds={settings.seconds} />
        <AnalogClock now={now} timeZone={LOCAL_TZ} />
        <Stopwatch />
      </div>

      <TimeZoneManager
        now={now}
        zones={zones}
        setZones={setZones}
        hour12={settings.hour12}
        seconds={settings.seconds}
      />

      <AlarmManager now={now} />
    </div>
  );
}

export default App;
