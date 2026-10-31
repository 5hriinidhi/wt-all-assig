import { memo } from "react";
import { formatDate, formatTime, LOCAL_TZ } from "../utils/time";

function DigitalClock({ now, hour12, seconds }) {
  return (
    <div className="clock-card">
      <h2>Digital Clock</h2>
      <h3 className="digital-time">{formatTime(now, LOCAL_TZ, { hour12, seconds })}</h3>
      <p className="muted">{formatDate(now, LOCAL_TZ)}</p>
      <p className="muted small">{LOCAL_TZ.replace("_", " ")}</p>
    </div>
  );
}

export default memo(DigitalClock);
