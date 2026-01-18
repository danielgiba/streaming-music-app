/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

interface Playlist {
  id: number;
  name: string;
  tracks: string[];
}

export default function PlaylistsPage() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [name, setName] = useState("");

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("playlists") || "[]");
    setPlaylists(data);
  }, []);

  const createPlaylist = () => {
    if (!name.trim()) return alert("Enter playlist name.");

    const newList = [...playlists, { id: Date.now(), name, tracks: [] }];
    localStorage.setItem("playlists", JSON.stringify(newList));

    setPlaylists(newList);
    setName("");
  };

  const deletePlaylist = (id: number) => {
    if (!confirm("Are you sure you want to delete this playlist?")) return;
    const updated = playlists.filter(p => p.id !== id);
    setPlaylists(updated);
    localStorage.setItem("playlists", JSON.stringify(updated));
  };

  return (
    <div className="page playlists">
      <h2>Your Playlists</h2>

      <div className="playlist-create">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Playlist name..."
        />
        <button onClick={createPlaylist}>Create</button>
      </div>

      <ul className="playlist-list">
        {playlists.map(p => (
          <li key={p.id} className="playlist-item">
            <Link to={`/playlist/${p.id}`}>{p.name}</Link>

            <button
              className="delete-btn"
              onClick={() => deletePlaylist(p.id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
