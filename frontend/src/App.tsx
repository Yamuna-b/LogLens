import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import HomePage from "./pages/HomePage";
import LogsPage from "./pages/LogsPage";
import IncidentsPage from "./pages/IncidentsPage";
import IncidentDetailPage from "./pages/IncidentDetailPage";
import IngestPage from "./pages/IngestPage";
import GalaxyBackground from "./components/GalaxyBackground";

export default function App() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    <>
      <GalaxyBackground />
      <header>
        <div className="inner">
          <NavLink to="/" className="brand" end>
            LogBeacon
          </NavLink>
          <span className="tagline">Logs &amp; incidents in one place</span>
          <nav aria-label="Main">
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/logs">Logs</NavLink>
            <NavLink to="/incidents">Incidents</NavLink>
            <NavLink to="/ingest">Send log</NavLink>
          </nav>
        </div>
      </header>
      <main className={isHome ? "main-landing" : "container"}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/logs" element={<LogsPage />} />
          <Route path="/incidents" element={<IncidentsPage />} />
          <Route path="/incidents/:id" element={<IncidentDetailPage />} />
          <Route path="/ingest" element={<IngestPage />} />
        </Routes>
      </main>
    </>
  );
}
