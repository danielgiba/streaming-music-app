/* eslint-disable react-hooks/set-state-in-effect */
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { usePlayer } from "../context/PlayerContext";
import { getTracks } from "../api/tracks";
import { FaPlay, FaTrash } from "react-icons/fa";
import type { Track } from "../types/Track";

interface Playlist {
  id: number;
  name: string;
  tracks: string[];
}

export default function PlaylistView() {
  const { id } = useParams();
  const { playTrack } = usePlayer();

  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState("");

  // Load playlist
  useEffect(() => {
    const all = JSON.parse(localStorage.getItem("playlists") || "[]");
    const found = all.find((p: Playlist) => p.id === Number(id)) || null;
    setPlaylist(found);
    if (found) setNewName(found.name);
  }, [id]);

  // Load tracks
  useEffect(() => {
    getTracks().then(res => setTracks(res.data));
  }, []);

  const saveRename = () => {
    if (!playlist) return;

    const all = JSON.parse(localStorage.getItem("playlists") || "[]");
    const updated = all.map((p: Playlist) =>
      p.id === playlist.id ? { ...p, name: newName } : p
    );

    localStorage.setItem("playlists", JSON.stringify(updated));
    setPlaylist({ ...playlist, name: newName });
    setRenaming(false);
  };

  const removeTrack = (trackId: string) => {
    if (!playlist) return;
    if (!confirm("Remove this song?")) return;

    const updated = {
      ...playlist,
      tracks: playlist.tracks.filter(id => id !== trackId)
    };

    const all = JSON.parse(localStorage.getItem("playlists") || "[]");
    const newAll = all.map((p: Playlist) =>
      p.id === playlist.id ? updated : p
    );

    localStorage.setItem("playlists", JSON.stringify(newAll));
    setPlaylist(updated);
  };

  if (!playlist) return <h2>Playlist not found.</h2>;

  return (
    <div className="page playlist-view">

      {/* Header */}
      <div className="playlist-header">
        {renaming ? (
          <div className="rename-box">
            <input value={newName} onChange={(e) => setNewName(e.target.value)} />
            <button onClick={saveRename}>Save</button>
            <button onClick={() => setRenaming(false)}>Cancel</button>
          </div>
        ) : (
          <>
            <h2>{playlist.name}</h2>
            <button onClick={() => setRenaming(true)}>Rename</button>
          </>
        )}
      </div>

      {/* Add track */}
      <div className="add-track-box">
        <select
          defaultValue=""
          onChange={(e) => {
            const trackId = e.target.value;
            if (!trackId) return;

            const updated = {
              ...playlist,
              tracks: [...playlist.tracks, trackId]
            };

            const all = JSON.parse(localStorage.getItem("playlists") || "[]");

            const newAll = all.map((p: Playlist) =>
              p.id === playlist.id ? updated : p
            );

            localStorage.setItem("playlists", JSON.stringify(newAll));
            setPlaylist(updated);
          }}
        >
          <option value="">Select track...</option>
          {tracks.map((t) => (
            <option key={t._id} value={t._id!}>
              {t.title} — {t.artist}
            </option>
          ))}
        </select>
      </div>

      {/* Track List */}
      <ul className="playlist-tracks">
        {playlist.tracks.map(trackId => {
          const t = tracks.find(tr => tr._id === trackId);
          if (!t) return null;

          return (
            <li key={t._id} className="track-item">

              <div className="track-left">
                <b>{t.title}</b>
                <p>{t.artist}</p>
              </div>

              <div className="track-buttons">
                <button className="play-btn" onClick={() => playTrack(t)}>
                  <FaPlay />
                </button>

                <button className="remove-btn" onClick={() => removeTrack(t._id!)}>
                  <FaTrash />
                </button>
              </div>

            </li>
          );
        })}
      </ul>

    </div>
  );
}
