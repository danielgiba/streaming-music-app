import { useEffect, useState } from "react";
import axios from "axios";

interface GenreStat {
  _id: string;
  count: number;
}

interface ArtistStat {
  _id: string;
  count: number;
}

interface TrackItem {
  _id: string;
  title: string;
  artist: string;
  genre: string;
  duration: number;
}

export default function StatsDashboard() {
  const [genres, setGenres] = useState<GenreStat[]>([]);
  const [artists, setArtists] = useState<ArtistStat[]>([]);
  const [longest, setLongest] = useState<TrackItem[]>([]);
  const [totalDuration, setTotalDuration] = useState<number>(0);
  const [recommend, setRecommend] = useState<TrackItem[]>([]);

  useEffect(() => {
    axios.get("/api/stats/genres").then((res) => setGenres(res.data));
    axios.get("/api/stats/artists").then((res) => setArtists(res.data));
    axios.get("/api/stats/longest").then((res) => setLongest(res.data));
    axios
      .get("/api/stats/total-duration")
      .then((res) => setTotalDuration(res.data.total || 0));
    axios
      .get("/api/stats/recommendations")
      .then((res) => setRecommend(res.data));
  }, []);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60)
      .toString()
      .padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="stats-page">
      <h2>Statistics & Recommendations</h2>

      {/* GENRES */}
      <section className="stats-section">
        <h3>Songs per Genre</h3>
        <ul className="stats-list">
          {genres.map((g) => (
            <li key={g._id}>
              <b>{g._id}</b>: {g.count}
            </li>
          ))}
        </ul>
      </section>

      {/* ARTISTS */}
      <section className="stats-section">
        <h3>Songs per Artist</h3>
        <ul className="stats-list">
          {artists.map((a) => (
            <li key={a._id}>
              <b>{a._id}</b>: {a.count}
            </li>
          ))}
        </ul>
      </section>

      {/* LONGEST */}
      <section className="stats-section">
        <h3>Top Longest Tracks</h3>
        <ul className="stats-list">
          {longest.map((t) => (
            <li key={t._id}>
              {t.title} — {formatTime(t.duration)}
            </li>
          ))}
        </ul>
      </section>

      {/* TOTAL DURATION */}
      <section className="stats-section">
        <h3>Total Duration</h3>
        <p className="duration-box">{formatTime(totalDuration)}</p>
      </section>

      {/* RECOMMENDATIONS */}
      <section className="stats-section">
        <h3>Recommendations</h3>
        <ul className="stats-list recommendations">
          {recommend.map((t) => (
            <li key={t._id}>
              <b>{t.title}</b> — {t.artist} <small>({t.genre})</small>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
