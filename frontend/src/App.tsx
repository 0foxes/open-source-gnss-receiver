
import { useEffect, useState } from "react";
import EarthGlobe from "./EarthGlobe";
import SatellitePlot from "./SatellitePlot";
import "./App.css";

type GPSData = {
  latitude: number;
  longitude: number;
  altitude: number;
  velocity: number;
  satellites: number;
};

const initialData: GPSData = {
  latitude: 43.4723,
  longitude: -80.5449,
  altitude: 350,
  velocity: 0,
  satellites: 8,
};

type View = "earth" | "sky";

function App() {
  const [gps, setGps] = useState(initialData);
  const [simulating, setSimulating] = useState(false);
  const [view, setView] = useState<View>("earth");

  useEffect(() => {
    if (!simulating) return;

    const interval = setInterval(() => {
      setGps((prev) => ({
        ...prev,
        latitude: prev.latitude + 0.00001,
        longitude: prev.longitude + 0.00001,
        altitude: prev.altitude + 2,
        velocity: 15 + Math.random() * 5,
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [simulating]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.repeat) return;

      switch (event.key) {
        case "Tab":
          event.preventDefault();
          setView((current) =>
            current === "earth" ? "sky" : "earth"
          );
          break;

        case " ":
          event.preventDefault();
          setSimulating((current) => !current);
          break;

        case "r":
        case "R":
          setGps(initialData);
          setSimulating(false);
          break;
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <main className="terminal">
      <header className="terminal-header">
        <div className="branding">
          <div>
            <h1>ORBITAL TERMINAL</h1>
            <p>GNSS RECEIVER // CONTROL SYSTEM</p>
          </div>
        </div>

        <div className="header-status">
          <span className="status-light" />
          <span>SIMULATION MODE</span>
        </div>
      </header>

      <div className="workspace">
        <section className="window main-window">
          <div className="window-title">
            <span>01 // ORBITAL MONITOR</span>
            <span className="window-decoration">◆ ◇ ×</span>
          </div>

          <div className="view-tabs">
            <button
              className={view === "earth" ? "active" : ""}
              onClick={() => setView("earth")}
            >
              EARTH VIEW
            </button>
            <button
              className={view === "sky" ? "active" : ""}
              onClick={() => setView("sky")}
            >
              SKY PLOT
            </button>
          </div>

          <div className="main-visualization">
            {view === "earth" ? <EarthGlobe /> : <SatellitePlot />}
          </div>
        </section>

        <aside className="sidebar">
          <section className="window telemetry-window">
            <div className="window-title">
              <span>02 // TELEMETRY</span>
              <span>◇</span>
            </div>

            <div className="telemetry-content">
              <div className="data-row">
                <span>LATITUDE</span>
                <strong>{gps.latitude.toFixed(6)}°</strong>
              </div>
              <div className="data-row">
                <span>LONGITUDE</span>
                <strong>{gps.longitude.toFixed(6)}°</strong>
              </div>
              <div className="data-row">
                <span>ALTITUDE</span>
                <strong>{gps.altitude.toFixed(1)} m</strong>
              </div>
              <div className="data-row">
                <span>VELOCITY</span>
                <strong>{gps.velocity.toFixed(1)} m/s</strong>
              </div>
            </div>
          </section>

          <section className="window satellite-window">
            <div className="window-title">
              <span>03 // SATELLITES</span>
              <span>◇</span>
            </div>

            <div className="satellite-content">
              <div className="satellite-count">
                <strong>6</strong>
                <span>VISIBLE</span>
              </div>
              <p className="sim-note">SIGNAL STRENGTH // dB-Hz (SIMULATED)</p>
              <div className="signal-bars">
                {[
                  { id: "G03", strength: 42 },
                  { id: "G08", strength: 38 },
                  { id: "G11", strength: 45 },
                  { id: "G17", strength: 22 },
                  { id: "G22", strength: 36 },
                  { id: "G27", strength: 33 },
                ].map((sat) => (
                  <div className="signal-column" key={sat.id}>
                    <span className="signal-value">{sat.strength}</span>

                    <div className="signal-track">
                      <div
                        className="signal-fill"
                        style={{
                          height: `${Math.min(100, (sat.strength / 50) * 100)}%`,
                          background: sat.id === "G17" ? "#ff8da9" : "#a6e7b5",
                        }}
                      />
                    </div>

                    <span className="signal-id">{sat.id}</span>
                  </div>
                ))}
              </div>

              
            </div>
          </section>

          <section className="window system-window">
            <div className="window-title">
              <span>04 // SYSTEM</span>
              <span>◇</span>
            </div>

            <div className="system-content">
              <p>
                <span className="online-indicator">●</span>
                {simulating ? " SIMULATION ACTIVE" : " SIMULATION IDLE"}
              </p>
              <p>RECEIVER: MOCK DATA</p>
              <p>DISPLAY: ONLINE</p>
            </div>
          </section>
        </aside>
      </div>

      <footer className="terminal-footer">
        <div className="footer-left">
          <span>SYS / GNSS-01</span>
          <span>● LOCAL TERMINAL</span>
        </div>

        <div className="footer-controls">
          <button onClick={() => setSimulating(!simulating)}>
            {simulating ? "■ PAUSE" : "▶ START"}
          </button>
          <button onClick={() => setView(view === "earth" ? "sky" : "earth")}>
            ◈ SWITCH VIEW
          </button>
          <button
            onClick={() => {
              setGps(initialData);
              setSimulating(false);
            }}
          >
            ↺ RESET
          </button>
        </div>
      </footer>
    </main>
  );
}

export default App;
