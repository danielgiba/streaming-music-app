/* eslint-disable react-hooks/exhaustive-deps */
import { createContext, useContext, useState, useRef, useEffect } from "react";
import type { Track } from "../types/Track";

interface PlayerContextType {
  queue: Track[];
  setQueue: (tracks: Track[]) => void;

  current: Track | null;
  playTrack: (track: Track) => void;

  next: () => void;
  previous: () => void;

  shuffle: boolean;
  setShuffle: (s: boolean) => void;

  repeat: boolean;
  setRepeat: (s: boolean) => void;

  playing: boolean;
  togglePlayPause: () => void;

  audio: React.MutableRefObject<HTMLAudioElement>;
  setVolume: (v: number) => void;

  progress: number;
  duration: number;
  setProgress: (p: number) => void;
}

// eslint-disable-next-line react-refresh/only-export-components
export const PlayerContext = createContext<PlayerContextType | null>(null);

// eslint-disable-next-line react-refresh/only-export-components
export const usePlayer = () => {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be inside Provider");
  return ctx;
};

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const audio = useRef(new Audio());

  const [queue, setQueue] = useState<Track[]>([]);
  const [current, setCurrent] = useState<Track | null>(null);

  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);

  const [playing, setPlaying] = useState(false);

  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  // LOAD NEW TRACK
  const playTrack = (track: Track) => {
    setCurrent(track);
    audio.current.src = `http://localhost:3001/api/tracks/${track._id}/audio`;
    audio.current.play();
    setPlaying(true);
  };

  const togglePlayPause = () => {
    if (!current) return;

    if (playing) {
      audio.current.pause();
      setPlaying(false);
    } else {
      audio.current.play();
      setPlaying(true);
    }
  };

  const next = () => {
    if (!current || queue.length === 0) return;

    if (repeat) return playTrack(current);

    let index = queue.findIndex(t => t._id === current._id);

    if (shuffle) {
      index = Math.floor(Math.random() * queue.length);
    } else {
      index = (index + 1) % queue.length;
    }

    playTrack(queue[index]);
  };

  const previous = () => {
    if (!current || queue.length === 0) return;

    let index = queue.findIndex(t => t._id === current._id);
    index = (index - 1 + queue.length) % queue.length;

    playTrack(queue[index]);
  };

  // TIMERS & EVENTS
  useEffect(() => {
    const a = audio.current;

    const update = () => {
      setProgress(a.currentTime);
      setDuration(a.duration || 0);
    };

    const ended = () => next();

    a.addEventListener("timeupdate", update);
    a.addEventListener("loadedmetadata", update);
    a.addEventListener("ended", ended);

    return () => {
      a.removeEventListener("timeupdate", update);
      a.removeEventListener("loadedmetadata", update);
      a.removeEventListener("ended", ended);
    };
  }, [current, queue, repeat, shuffle]);

  const setVolume = (v: number) => {
    audio.current.volume = v;
  };

  // Seek (jump to second)
  const seek = (t: number) => {
    audio.current.currentTime = t;
    setProgress(t);
  };

  return (
    <PlayerContext.Provider
      value={{
        queue,
        setQueue,

        current,
        playTrack,

        next,
        previous,

        shuffle,
        setShuffle,

        repeat,
        setRepeat,

        playing,
        togglePlayPause,

        audio,
        setVolume,

        progress,
        duration,
        setProgress: seek
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}
