import { memo } from "react";

function Controls({ settings, onChange }) {
  const set = (key, value) => onChange({ ...settings, [key]: value });

  return (
    <div className="controls">
      <button onClick={() => set("theme", settings.theme === "dark" ? "light" : "dark")}>
        {settings.theme === "dark" ? "☀ Light" : "🌙 Dark"}
      </button>
      <button onClick={() => set("hour12", !settings.hour12)}>
        {settings.hour12 ? "12-hour" : "24-hour"}
      </button>
      <button onClick={() => set("seconds", !settings.seconds)}>
        Seconds: {settings.seconds ? "On" : "Off"}
      </button>
    </div>
  );
}

export default memo(Controls);
