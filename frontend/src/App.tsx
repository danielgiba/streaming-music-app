import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import TracksPage from "./pages/TracksPage";
import StatsPage from "./pages/StatsPage";
import PlaylistsPage from "./pages/PlaylistsPage";  
import PlaylistView from "./pages/PlaylistView";    
import { PlayerProvider } from "./context/PlayerContext";
import PlayerBar from "./components/PlayerBar";

export default function App() {
  return (
    <PlayerProvider>
      <BrowserRouter>

        {/*navbar*/}
        <nav className="navbar">
          <Link to="/" className="nav-item">Songs</Link>
          <Link to="/stats" className="nav-item">Stats</Link>
          <Link to="/playlists" className="nav-item">Playlists</Link>
        </nav>

        {/*all pages */}
        <Routes>
          <Route path="/" element={<TracksPage />} />
          <Route path="/stats" element={<StatsPage />} />

          {/*page forlist of playlists */}
          <Route path="/playlists" element={<PlaylistsPage />} />

          {/*page for single playlist */}
          <Route path="/playlist/:id" element={<PlaylistView />} />
        </Routes>

        <PlayerBar />

      </BrowserRouter>
    </PlayerProvider>
  );
}
