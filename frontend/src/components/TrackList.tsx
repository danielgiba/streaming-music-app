import { useEffect, useState } from "react";
import type { Track } from "../types/Track";
import { getTracks, deleteTrack, getAudioStreamUrl } from "../api/tracks";
import TrackEditForm from "./TrackEditForm";
import { usePlayer } from "../context/PlayerContext";

// import ICONS
import { FaPlay } from "react-icons/fa";

export default function TrackList() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [editingTrack, setEditingTrack] = useState<Track | null>(null);

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("title");

  const { playTrack, setQueue } = usePlayer();

  const loadTracks = async () => {
    const res = await getTracks();
    setTracks(res.data);
  };

  useEffect(() => {
    (async () => {
      const res = await getTracks();
      setTracks(res.data);
    })();
  }, []);

  useEffect(() => {
    setQueue(
      tracks.map(t => ({
        ...t,
        url: getAudioStreamUrl(t._id!)
      }))
    );
  }, [tracks, setQueue]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this song?")) return;
    await deleteTrack(id);
    alert("Song deleted.");
    loadTracks();
  };

  const filtered = tracks.filter(t =>
    (t.title?.toLowerCase() || "").includes(search.toLowerCase()) ||
    (t.artist?.toLowerCase() || "").includes(search.toLowerCase()) ||
    (t.album?.toLowerCase() || "").includes(search.toLowerCase()) ||
    (t.genre?.toLowerCase() || "").includes(search.toLowerCase())
  );

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "recent") {
      return b._id!.localeCompare(a._id!);
    }
    return (a[sortBy as keyof Track] || "")
      .toString()
      .localeCompare((b[sortBy as keyof Track] || "").toString());
  });

  return (
    <div className="track-list">

      <h2>Song List</h2>

      {/* Search + Sort */}
      <div className="filters">
        <input
          type="text"
          placeholder="Search songs..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="sort-select"
        >
          <option value="title">Title</option>
          <option value="artist">Artist</option>
          <option value="album">Album</option>
          <option value="genre">Genre</option>
          <option value="recent">Recently Added</option>
        </select>
      </div>

      <div className="table-header">
        <span>#</span>
        <span>Title</span>
        <span>Album</span>
        <span>Genre</span>
        <span>Actions</span>
      </div>

      {sorted.map((t, index) => (
        <div className="track-row" key={t._id}>
          <span>{index + 1}</span>

          <span className="title-col">
            <b>{t.title}</b>
            <p className="artist">{t.artist}</p>
          </span>

          <span>{t.album}</span>
          <span>{t.genre}</span>

          <span className="buttons">
            
            {/* ICON PLAY BUTTON */}
            <button
              className="play-btn"
              onClick={() =>
                playTrack({ ...t, url: getAudioStreamUrl(t._id!) })
              }
            >
              <FaPlay size={14} />
            </button>

            <button className="edit-btn" onClick={() => setEditingTrack(t)}>
              Edit
            </button>

            <button className="delete-btn" onClick={() => handleDelete(t._id!)}>
              Delete
            </button>
          </span>

          {editingTrack?._id === t._id && (
            <TrackEditForm
              track={editingTrack!}
              onUpdated={() => {
                setEditingTrack(null);
                loadTracks();
              }}
              onCancel={() => setEditingTrack(null)}
            />
          )}
        </div>
      ))}
    </div>
  );
}
