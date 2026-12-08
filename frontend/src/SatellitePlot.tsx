import { useEffect, useState } from "react";
import type { Satellite } from "./types";

export default function SatellitePlot({
  satellites,
}: {
  satellites: Satellite[];
}) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const cx = 150;
  const cy = 150;
  const radius = 120;

  const selected = satellites.find((satellite) => satellite.id === selectedId)
    ?? satellites[0];
  const selectedIndex = selected
    ? satellites.findIndex((satellite) => satellite.id === selected.id)
    : -1;

  const cycleSatellite = (direction: number) => {
    if (!satellites.length) return;
    const currentIndex = selectedIndex >= 0 ? selectedIndex : 0;
    const nextIndex =
      (currentIndex + direction + satellites.length) % satellites.length;
    setSelectedId(satellites[nextIndex].id);
    setConfirmed(false);
  };

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!satellites.length) return;

      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        const currentIndex = selectedIndex >= 0 ? selectedIndex : 0;
        const direction = event.key === "ArrowLeft" ? -1 : 1;
        const nextIndex =
          (currentIndex + direction + satellites.length) % satellites.length;
        setSelectedId(satellites[nextIndex].id);
        setConfirmed(false);
      }

      if (event.key === "Enter") {
        event.preventDefault();
        setConfirmed(true);
      }

      if (event.key === "Escape") {
        event.preventDefault();
        setConfirmed(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [satellites, selectedIndex]);

  if (!selected) {
    return (
      <div className="satellite-panel empty-satellite-panel">
        No satellite data available
      </div>
    );
  }

  return (
    <div className="satellite-panel">
      <div className="skyplot-layout">
        <div className="skyplot-area">
          <svg viewBox="0 0 300 300" className="skyplot">
            {[30, 60, 90].map((elevation) => (
              <circle
                key={elevation}
                cx={cx}
                cy={cy}
                r={radius * (1 - elevation / 90)}
                fill="none"
                stroke="#59476b"
                strokeWidth="1"
              />
            ))}
            <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#80658e" strokeWidth="1.5" />
            <line x1="30" y1="150" x2="270" y2="150" stroke="#59476b" />
            <line x1="150" y1="30" x2="150" y2="270" stroke="#59476b" />
            <text x="150" y="18" textAnchor="middle" fill="#ffafd4">N</text>
            <text x="150" y="293" textAnchor="middle" fill="#ffafd4">S</text>
            <text x="15" y="154" textAnchor="middle" fill="#ffafd4">W</text>
            <text x="285" y="154" textAnchor="middle" fill="#ffafd4">E</text>

            {satellites.map((satellite) => {
              const angle = (satellite.azimuth * Math.PI) / 180;
              const r = radius * (1 - satellite.elevation / 90);
              const x = cx + r * Math.sin(angle);
              const y = cy - r * Math.cos(angle);
              const isSelected = selected.id === satellite.id;

              return (
                <g
                  key={satellite.id}
                  onClick={() => {
                    setSelectedId(satellite.id);
                    setConfirmed(false);
                  }}
                  style={{ cursor: "pointer" }}
                >
                  {isSelected && (
                    <rect
                      x={x - 18}
                      y={y - 18}
                      width="36"
                      height="36"
                      fill="none"
                      stroke="#ff75b5"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                    />
                  )}
                  <rect
                    x={x - 13}
                    y={y - 13}
                    width="26"
                    height="26"
                    fill={satellite.tracked ? "#245444" : "#40364c"}
                    stroke={satellite.tracked ? "#a6f0b4" : "#9b8aa9"}
                    strokeWidth="2"
                  />
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="12"
                    pointerEvents="none"
                  >
                    {satellite.id}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="satellite-info">
          <div className="satellite-info-title">
            {confirmed ? "Selected" : "Satellite"} G{selected.id.toString().padStart(2, "0")}
          </div>

          <div className="satellite-info-body">
            <div className="sat-info-row">
              <span>Azimuth</span>
              <strong>{selected.azimuth.toFixed(1)}&deg;</strong>
            </div>
            <div className="sat-info-row">
              <span>Elevation</span>
              <strong>{selected.elevation.toFixed(1)}&deg;</strong>
            </div>
            <div className="sat-info-row">
              <span>Signal</span>
              <strong>{selected.snr} dB-Hz</strong>
            </div>
            <div className="sat-info-row">
              <span>Status</span>
              <strong className={selected.tracked ? "tracked" : "not-tracked"}>
                {selected.tracked ? "Tracked" : "Not tracked"}
              </strong>
            </div>
          </div>

          <div className="satellite-navigation">
            <button onClick={() => cycleSatellite(-1)} aria-label="Previous satellite">&lt;</button>
            <span>{selectedIndex + 1} / {satellites.length}</span>
            <button onClick={() => cycleSatellite(1)} aria-label="Next satellite">&gt;</button>
          </div>
        </div>
      </div>
    </div>
  );
}
