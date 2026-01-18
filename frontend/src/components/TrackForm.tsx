import { useState } from "react";
import { createTrack } from "../api/tracks";

export default function TrackForm({ onAdded }: { onAdded: () => void }) {
  const [file, setFile] = useState<File | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return alert("Select an audio file");

    const form = new FormData();
    form.append("file", file);

    try {
      await createTrack(form);
      alert("Song added successfully!");
      onAdded();
    } catch (err) {
      console.error(err);
      alert("Failed to upload song.");
    }
  };

  return (
    <div className="add-song-card">
      <form onSubmit={submit}>
        <h2>Add Song</h2>

        <input
          type="file"
          accept="audio/*"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="file-input"
        />

        <button type="submit" className="btn-primary">Add</button>
      </form>
    </div>

  );
}
