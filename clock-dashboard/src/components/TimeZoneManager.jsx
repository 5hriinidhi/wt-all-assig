import { memo, useState } from "react";
import AnalogClock from "./AnalogClock";
import { ZONES, diffLabel, formatDate, formatTime, isDaytime } from "../utils/time";

function TimeZoneManager({ now, zones, setZones, hour12, seconds }) {
  const [selected, setSelected] = useState("");

  const available = ZONES.filter((z) => !zones.includes(z.tz));
  const cityOf = (tz) => ZONES.find((z) => z.tz === tz)?.city ?? tz;

  const add = () => {
    if (!selected) return;
    setZones([...zones, selected]);
    setSelected("");
  };

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>World Clocks</h2>
        <div className="row">
          <select value={selected} onChange={(e) => setSelected(e.target.value)}>
            <option value="">Add a city…</option>
            {available.map((z) => (
              <option key={z.tz} value={z.tz}>{z.city}</option>
            ))}
          </select>
          <button onClick={add} disabled={!selected}>Add</button>
        </div>
      </div>

      {zones.length === 0 && <p className="muted">No cities yet — add one above.</p>}

      <div className="zone-grid">
        {zones.map((tz) => (
          <div key={tz} className="zone-card">
            <div className="zone-top">
              <strong>{cityOf(tz)}</strong>
              <span title={isDaytime(now, tz) ? "Daytime" : "Night"}>{isDaytime(now, tz) ? "☀" : "🌙"}</span>
            </div>
            <AnalogClock now={now} timeZone={tz} title="" size={120} />
            <div className="zone-time">{formatTime(now, tz, { hour12, seconds })}</div>
            <div className="muted small">{formatDate(now, tz)} · {diffLabel(now, tz)}</div>
            <button className="ghost" onClick={() => setZones(zones.filter((z) => z !== tz))}>Remove</button>
          </div>
        ))}
      </div>
    </section>
  );
}

export default memo(TimeZoneManager);
