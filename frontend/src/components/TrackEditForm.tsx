import { useState } from "react";
import { updateTrack, uploadNewAudio } from "../api/tracks";
import type { Track } from "../types/Track";

interface Props {
  track: Track;
  onUpdated: () => void;
  onCancel: () => void;
}

export default function TrackEditForm({ track, onUpdated, onCancel }: Props) {
  const [title, setTitle] = useState(track.title);
  const [artist, setArtist] = useState(track.artist);
  const [album, setAlbum] = useState(track.album);
  const [genre, setGenre] = useState(track.genre);
  const [file, setFile] = useState<File | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // Update metadata
      await updateTrack(track._id!, { title, artist, album, genre });

      // Replace audio if a new file was selected
      if (file) {
        const form = new FormData();
        form.append("file", file);
        await uploadNewAudio(track._id!, form);
      }

      alert("Song updated successfully!");
      onUpdated();
    } catch (err) {
      console.error(err);
      alert("Failed to update song.");
    }
  };

  return (
    <form onSubmit={submit} className="edit-form-container">
      <h3>Edit Song</h3>

      <input value={title} onChange={e => setTitle(e.target.value)} />
      <input value={artist} onChange={e => setArtist(e.target.value)} />
      <input value={album} onChange={e => setAlbum(e.target.value)} />
      <input value={genre} onChange={e => setGenre(e.target.value)} />

      <label>Upload new audio file (optional)</label>
      <input
        type="file"
        accept="audio/*"
        onChange={e => setFile(e.target.files?.[0] || null)}
      />

      <button type="submit">Save Changes</button>
      <button type="button" onClick={onCancel}>Cancel</button>
    </form>
  );
}
