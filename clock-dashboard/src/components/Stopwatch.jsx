import { memo, useEffect, useState } from "react";

const fmt = (ms) => {
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const c = Math.floor((ms % 1000) / 10);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(c).padStart(2, "0")}`;
};

function Stopwatch() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState([]);

  useEffect(() => {
    if (!running) return;
    const start = Date.now() - elapsed;
    const id = setInterval(() => setElapsed(Date.now() - start), 50);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const reset = () => {
    setElapsed(0);
    setRunning(false);
    setLaps([]);
  };

  return (
    <div className="clock-card">
      <h2>Stopwatch</h2>
      <h1 className="digital-time">{fmt(elapsed)}</h1>
      <div className="row center-row">
        <button onClick={() => setRunning(true)} disabled={running}>Start</button>
        <button onClick={() => setRunning(false)} disabled={!running}>Stop</button>
        <button onClick={() => setLaps([elapsed, ...laps])} disabled={!running}>Lap</button>
        <button onClick={reset}>Reset</button>
      </div>
      {laps.length > 0 && (
        <ol className="laps">
          {laps.map((l, i) => (
            <li key={i}>Lap {laps.length - i}: {fmt(l)}</li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default memo(Stopwatch);
