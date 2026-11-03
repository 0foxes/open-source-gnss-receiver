import { useEffect, useState } from "react";

type Satellite = {
  id: number;
  azimuth: number;
  elevation: number;
  snr: number;
  tracked: boolean;
};

const satellites: Satellite[] = [
  { id: 3, azimuth: 30, elevation: 65, snr: 42, tracked: true },
  { id: 8, azimuth: 110, elevation: 40, snr: 38, tracked: true },
  { id: 11, azimuth: 200, elevation: 75, snr: 45, tracked: true },
  { id: 17, azimuth: 270, elevation: 25, snr: 22, tracked: false },
  { id: 22, azimuth: 310, elevation: 50, snr: 36, tracked: true },
  { id: 27, azimuth: 155, elevation: 30, snr: 33, tracked: true },
];

export default function SatellitePlot() {
    const [selected, setSelected] = useState<Satellite>(satellites[0]);
    const [confirmed, setConfirmed] = useState(false);
    const cx = 150;
    const cy = 150;
    const radius = 120;

    const selectedIndex = satellites.findIndex(
        (sat) => sat.id === selected.id
    );

    const cycleSatellite = (direction: number) => {
        const nextIndex =
            (selectedIndex + direction + satellites.length) %
            satellites.length;

        setSelected(satellites[nextIndex]);
        setConfirmed(false);
    };

    useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();

        const direction = event.key === "ArrowLeft" ? -1 : 1;

        setSelected((current) => {
            const index = satellites.findIndex(
            (sat) => sat.id === current.id
            );

            return satellites[
            (index + direction + satellites.length) % satellites.length
            ];
        });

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

    return () => {
        window.removeEventListener("keydown", handleKeyDown);
    };
    }, []);


    return (
        <div className="satellite-panel">
        <div className="skyplot-layout">
            {/* LEFT: SKY PLOT */}
            <div className="skyplot-area">
            <svg viewBox="0 0 300 300" className="skyplot">
                {/* Elevation rings */}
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

                {/* Horizon */}
                <circle
                cx={cx}
                cy={cy}
                r={radius}
                fill="none"
                stroke="#80658e"
                strokeWidth="1.5"
                />

                {/* Compass axes */}
                <line
                x1="30"
                y1="150"
                x2="270"
                y2="150"
                stroke="#59476b"
                />
                <line
                x1="150"
                y1="30"
                x2="150"
                y2="270"
                stroke="#59476b"
                />

                {/* Compass labels */}
                <text x="150" y="18" textAnchor="middle" fill="#ffafd4">
                N
                </text>
                <text x="150" y="293" textAnchor="middle" fill="#ffafd4">
                S
                </text>
                <text x="15" y="154" textAnchor="middle" fill="#ffafd4">
                W
                </text>
                <text x="285" y="154" textAnchor="middle" fill="#ffafd4">
                E
                </text>

                {/* Satellites */}
                {satellites.map((sat) => {
                const angle = (sat.azimuth * Math.PI) / 180;
                const r = radius * (1 - sat.elevation / 90);

                const x = cx + r * Math.sin(angle);
                const y = cy - r * Math.cos(angle);

                const isSelected = selected.id === sat.id;

                return (
                    <g
                    key={sat.id}
                    onClick={() => {
                    setSelected(sat);
                    setConfirmed(false);
                    }}
                    style={{ cursor: "pointer" }}
                    >
                    {/* Selection highlight */}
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

                    {/* Satellite marker */}
                    <rect
                        x={x - 13}
                        y={y - 13}
                        width="26"
                        height="26"
                        fill={sat.tracked ? "#245444" : "#40364c"}
                        stroke={sat.tracked ? "#a6f0b4" : "#9b8aa9"}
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
                        {sat.id}
                    </text>
                    </g>
                );
                })}
            </svg>
            </div>

            {/* RIGHT: SATELLITE INFORMATION */}
            <div className="satellite-info">
            <div className="satellite-info-title">
            {confirmed ? "● SELECTED" : "◇ HIGHLIGHTED"} //
            {" "}SATELLITE G{selected.id.toString().padStart(2, "0")}
            </div>

            <div className="satellite-info-body">
                <div className="sat-info-row">
                <span>AZIMUTH</span>
                <strong>{selected.azimuth}°</strong>
                </div>

                <div className="sat-info-row">
                <span>ELEVATION</span>
                <strong>{selected.elevation}°</strong>
                </div>

                <div className="sat-info-row">
                <span>SIGNAL</span>
                <strong>{selected.snr} dB-Hz</strong>
                </div>

                <div className="sat-info-row">
                <span>STATUS</span>
                <strong
                    className={
                    selected.tracked ? "tracked" : "not-tracked"
                    }
                >
                    {selected.tracked ? "TRACKED" : "NOT TRACKED"}
                </strong>
                </div>
            </div>

            <div className="satellite-navigation">
                <button onClick={() => cycleSatellite(-1)}>
                ◀
                </button>

                <span>
                {selectedIndex + 1} / {satellites.length}
                </span>

                <button onClick={() => cycleSatellite(1)}>
                ▶
                </button>
            </div>
            </div>
        </div>
        </div>
    );
}
