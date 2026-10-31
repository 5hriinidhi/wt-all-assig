import { memo, useEffect, useRef, useState } from "react";
import useLocalStorage from "../hooks/useLocalStorage";

function beep(ctxRef) {
  try {
    if (!ctxRef.current) ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    const ctx = ctxRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.value = 880;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch {
    /* audio blocked */
  }
}

const pad = (n) => String(n).padStart(2, "0");

function AlarmManager({ now }) {
  const [alarms, setAlarms] = useLocalStorage("alarms", []);
  const [time, setTime] = useState("07:00");
  const [label, setLabel] = useState("");
  const [ringing, setRinging] = useState(null);
  const lastFired = useRef("");
  const audioRef = useRef(null);

  // check alarms once per second
  useEffect(() => {
    if (now.getSeconds() !== 0) return;
    const key = `${now.getHours()}:${now.getMinutes()}:${now.toDateString()}`;
    if (lastFired.current === key) return;
    const current = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const hit = alarms.find((a) => a.enabled && a.time === current);
    if (hit) {
      lastFired.current = key;
      setRinging(hit);
      if (hit.once) setAlarms((prev) => prev.filter((a) => a.id !== hit.id));
    }
  }, [now, alarms, setAlarms]);

  // beep while ringing
  useEffect(() => {
    if (!ringing) return;
    beep(audioRef);
    const id = setInterval(() => beep(audioRef), 700);
    return () => clearInterval(id);
  }, [ringing]);

  const addAlarm = () => {
    if (!time) return;
    setAlarms([...alarms, { id: Date.now(), time, label: label.trim() || "Alarm", enabled: true }]);
    setLabel("");
  };

  const snooze = () => {
    const d = new Date(Date.now() + 5 * 60000);
    setAlarms((prev) => [
      ...prev,
      { id: Date.now(), time: `${pad(d.getHours())}:${pad(d.getMinutes())}`, label: "Snooze", enabled: true, once: true },
    ]);
    setRinging(null);
  };

  const sorted = [...alarms].sort((a, b) => a.time.localeCompare(b.time));

  return (
    <section className="panel">
      <h2>Alarms</h2>

      {ringing && (
        <div className="ringing">
          <strong>⏰ {ringing.label} — {ringing.time}</strong>
          <div className="row">
            <button onClick={snooze}>Snooze 5 min</button>
            <button onClick={() => setRinging(null)}>Dismiss</button>
          </div>
        </div>
      )}

      <div className="row wrap">
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        <input
          type="text"
          placeholder="Label"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addAlarm()}
        />
        <button onClick={addAlarm}>Add alarm</button>
      </div>

      <ul className="alarm-list">
        {sorted.length === 0 && <li className="muted">No alarms set.</li>}
        {sorted.map((a) => (
          <li key={a.id} className={a.enabled ? "" : "off"}>
            <span className="alarm-time">{a.time}</span>
            <span className="alarm-label">{a.label}</span>
            <label className="switch">
              <input
                type="checkbox"
                checked={a.enabled}
                onChange={() => setAlarms(alarms.map((x) => (x.id === a.id ? { ...x, enabled: !x.enabled } : x)))}
              />
              <span>{a.enabled ? "On" : "Off"}</span>
            </label>
            <button className="ghost" onClick={() => setAlarms(alarms.filter((x) => x.id !== a.id))}>✕</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default memo(AlarmManager);
