import { useEffect, useState } from "react";
import EarthGlobe from "./EarthGlobe";
import SatellitePlot from "./SatellitePlot";
import type { GPSData, Satellite } from "./types";
import "./App.css";

const initialData: GPSData = {
  latitude: 43.4723,
  longitude: -80.5449,
  altitude: 350,
  velocity: 0,
  satellites: [
    { id: 3, azimuth: 30, elevation: 65, snr: 42, tracked: true },
    { id: 8, azimuth: 110, elevation: 40, snr: 38, tracked: true },
    { id: 11, azimuth: 200, elevation: 75, snr: 45, tracked: true },
    { id: 17, azimuth: 270, elevation: 25, snr: 22, tracked: false },
    { id: 22, azimuth: 310, elevation: 50, snr: 36, tracked: true },
    { id: 27, azimuth: 155, elevation: 30, snr: 33, tracked: true },
    { id: 32, azimuth: 70, elevation: 55, snr: 31, tracked: false },
    { id: 6, azimuth: 235, elevation: 20, snr: 28, tracked: false },
  ],
};

function isNullableNumber(value: unknown): value is number | null {
  return value === null || typeof value === "number";
}

function isSatellite(value: unknown): value is Satellite {
  if (!value || typeof value !== "object") return false;
  const satellite = value as Record<string, unknown>;
  return (
    typeof satellite.id === "number" &&
    typeof satellite.azimuth === "number" &&
    typeof satellite.elevation === "number" &&
    typeof satellite.snr === "number" &&
    typeof satellite.tracked === "boolean"
  );
}

function isGPSData(value: unknown): value is GPSData {
  if (!value || typeof value !== "object") return false;
  const data = value as Record<string, unknown>;
  return (
    isNullableNumber(data.latitude) &&
    isNullableNumber(data.longitude) &&
    isNullableNumber(data.altitude) &&
    isNullableNumber(data.velocity) &&
    Array.isArray(data.satellites) &&
    data.satellites.every(isSatellite)
  );
}

type View = "earth" | "sky";

function formatCoordinate(value: number | null, digits = 6) {
  return value === null ? "No fix" : `${value.toFixed(digits)}\u00b0`;
}

function App() {
  const [gps, setGps] = useState<GPSData>(initialData);
  const [simulating, setSimulating] = useState(false);
  const [address, setAddress] = useState("192.168.1.100");
  const [connected, setConnected] = useState(false);
  const [live, setLive] = useState(false);
  const [view, setView] = useState<View>("earth");

  useEffect(() => {
    if (!simulating) return;

    const interval = setInterval(() => {
      setGps((prev) => ({
        ...prev,
        latitude: prev.latitude === null ? null : prev.latitude + 0.00001,
        longitude: prev.longitude === null ? null : prev.longitude + 0.00001,
        altitude: prev.altitude === null ? null : prev.altitude + 2,
        velocity: 15 + Math.random() * 5,
        satellites: prev.satellites.map((satellite) => ({
          ...satellite,
          azimuth: (satellite.azimuth + 1) % 360,
        })),
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [simulating]);

  useEffect(() => {
    if (!live) return;

    const source = new EventSource(`http://${address}/api/gps`);

    source.onopen = () => setConnected(true);
    source.onmessage = (event) => {
      try {
        const data: unknown = JSON.parse(event.data);
        if (!isGPSData(data)) throw new Error("Invalid GPS data structure");
        setGps(data);
        setConnected(true);
      } catch (error) {
        console.error("Invalid GPS data received from receiver", error);
      }
    };
    source.onerror = () => setConnected(false);

    return () => {
      source.close();
    };
  }, [live, address]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.repeat || live) return;
      if (event.key === "r" || event.key === "R") {
        setGps(initialData);
        setSimulating(false);
        setConnected(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [live]);

  const startSimulation = () => {
    if (live) return;
    setSimulating((current) => !current);
  };

  const receiverStatus = !live
    ? simulating ? "Simulation mode" : "Demo mode"
    : connected
      ? "Connected"
      : "Waiting for data";
  const trackedSatellites = gps.satellites.filter(
    (satellite) => satellite.tracked,
  ).length;

  return (
    <main className="terminal">
      <header className="terminal-header">
        <div className="branding">
          <div>
            <h1>Supersonic</h1>
            <p>GNSS Receiver</p>
          </div>
        </div>

        <div className="header-status">
          <span className="status-light" />
          <span>{live ? connected ? "Connected" : "Waiting" : "Demo mode"}</span>
        </div>
      </header>

      <div className="workspace">
        <section className="window main-window">
          <div className="window-title">
            <span>Satellite view</span>
          </div>

          <div className="view-tabs">
            <button
              className={view === "earth" ? "active" : ""}
              onClick={() => setView("earth")}
            >
              Earth orbit simulation
            </button>
            <button
              className={view === "sky" ? "active" : ""}
              onClick={() => setView("sky")}
            >
              Sky plot
            </button>
          </div>

          <div
            className={`main-visualization ${view === "sky" ? "sky-visualization" : ""}`}
          >
            {view === "earth" ? (
              <EarthGlobe satellites={gps.satellites} />
            ) : (
              <SatellitePlot satellites={gps.satellites} />
            )}
          </div>
        </section>

        <aside className="sidebar">
          <section className="window telemetry-window">
            <div className="window-title">
              <span>Position</span>
            </div>

            <div className="telemetry-content">
              <div className="data-row">
                <span>Latitude</span>
                <strong>{formatCoordinate(gps.latitude)}</strong>
              </div>
              <div className="data-row">
                <span>Longitude</span>
                <strong>{formatCoordinate(gps.longitude)}</strong>
              </div>
              <div className="data-row">
                <span>Altitude</span>
                <strong>{gps.altitude === null ? "No fix" : `${gps.altitude.toFixed(1)} m`}</strong>
              </div>
              <div className="data-row">
                <span>Velocity</span>
                <strong>{gps.velocity === null ? "No fix" : `${gps.velocity.toFixed(1)} m/s`}</strong>
              </div>
            </div>
          </section>

          <section className="window satellite-window">
            <div className="window-title">
              <span>Satellites</span>
            </div>

            <div className="satellite-content">
              <div className="satellite-count">
                <strong>
                  {gps.satellites.length} satellites visible · {trackedSatellites} tracked
                </strong>
              </div>
              <p className="sim-note">Signal strength (dB-Hz)</p>
              <div className="signal-bars">
                {gps.satellites.map((satellite) => (
                  <div className="signal-column" key={satellite.id}>
                    <span className="signal-value">{satellite.snr}</span>
                    <div className="signal-track">
                      <div
                        className="signal-fill"
                        style={{
                          height: `${Math.max(0, Math.min(100, (satellite.snr / 50) * 100))}%`,
                          background: satellite.tracked ? "#a6e7b5" : "#ff8da9",
                        }}
                      />
                    </div>
                    <span className="signal-id">G{satellite.id.toString().padStart(2, "0")}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="window system-window">
            <div className="window-title">
              <span>Receiver</span>
            </div>

            <div className="system-content">
              <input
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                onKeyDown={(event) => event.stopPropagation()}
                placeholder="Receiver IP[:port]"
                disabled={live}
              />
              <button
                onClick={() => {
                  setSimulating(false);
                  setConnected(false);
                  if (live) setGps(initialData);
                  setLive(!live);
                }}
              >
                {live ? "Disconnect" : "Connect"}
              </button>
              <p>{receiverStatus}</p>
            </div>
          </section>
        </aside>
      </div>

      <footer className="terminal-footer">
        <div className="footer-left">
          <span>{live ? "Live receiver" : "Local demo"}</span>
        </div>

        <div className="footer-controls">
          <button onClick={startSimulation} disabled={live}>
            {simulating ? "Pause demo" : "Start demo"}
          </button>
          <button onClick={() => setView(view === "earth" ? "sky" : "earth")}>
            Switch view
          </button>
          <button
            disabled={live}
            onClick={() => {
              setGps(initialData);
              setSimulating(false);
              setConnected(false);
            }}
          >
            Reset
          </button>
        </div>
      </footer>
    </main>
  );
}

export default App;
