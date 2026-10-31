import { memo } from "react";
import { getParts } from "../utils/time";

function AnalogClock({ now, timeZone, title = "Analog Clock", size = 220 }) {
  const { hour, minute, second } = getParts(now, timeZone);

  const secondDeg = second * 6;
  const minuteDeg = minute * 6 + second * 0.1;
  const hourDeg = (hour % 12) * 30 + minute * 0.5;

  // avoid the hand spinning backwards when it wraps from 59 -> 0
  const secondStyle = {
    transform: `translateX(-50%) rotate(${secondDeg}deg)`,
    transition: second === 0 ? "none" : undefined,
  };

  return (
    <div className="clock-card">
      {title && <h2>{title}</h2>}
      <div className="clock" style={{ width: size, height: size }}>
        {[...Array(12)].map((_, i) => (
          <div key={i} className="tick" style={{ transform: `translateX(-50%) rotate(${i * 30}deg)` }} />
        ))}
        <div className="hand hour" style={{ transform: `translateX(-50%) rotate(${hourDeg}deg)` }} />
        <div className="hand minute" style={{ transform: `translateX(-50%) rotate(${minuteDeg}deg)` }} />
        <div className="hand second" style={secondStyle} />
        <div className="center" />
      </div>
    </div>
  );
}

export default memo(AnalogClock);
