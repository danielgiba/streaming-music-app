import { usePlayer } from "../context/PlayerContext";
import {
  FaPlay,
  FaPause,
  FaStepBackward,
  FaStepForward,
  FaRandom,
  FaRedo
} from "react-icons/fa";

export default function PlayerBar() {
  const {
    current,
    playing,
    next,
    previous,
    shuffle,
    setShuffle,
    repeat,
    setRepeat,
    setVolume,
    togglePlayPause,
    progress,
    duration,
    setProgress
  } = usePlayer();

  if (!current) return null;

  return (
    <div className="player-bar">

      {/* Track info */}
      <div className="track-info">
        <b>{current.title}</b>
        <p>{current.artist}</p>
      </div>

      {/* Center section: times + seek bar */}
      <div className="progress-section">
        <span className="time">{formatTime(progress)}</span>

        <input
          className="seek-bar"
          type="range"
          min={0}
          max={duration}
          value={progress}
          step={0.01}
          onChange={(e) => {
            const val = Number(e.target.value);
            setProgress(val);
          }}
        />

        <span className="time">{formatTime(duration)}</span>
      </div>

      {/* Controls */}
      <div className="controls">
        <button className={shuffle ? "active" : ""} onClick={() => setShuffle(!shuffle)}>
          <FaRandom />
        </button>

        <button onClick={previous}>
          <FaStepBackward />
        </button>

        <button onClick={togglePlayPause} className="play-main">
          {playing ? <FaPause /> : <FaPlay />}
        </button>

        <button onClick={next}>
          <FaStepForward />
        </button>

        <button className={repeat ? "active" : ""} onClick={() => setRepeat(!repeat)}>
          <FaRedo />
        </button>
      </div>

      {/* Volume */}
      <div className="volume">
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          onChange={(e) => setVolume(Number(e.target.value))}
        />
      </div>
    </div>
  );
}

function formatTime(t: number) {
  if (!t || isNaN(t)) return "0:00";
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}
