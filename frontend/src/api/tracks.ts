import axios from "axios";
import type { Track } from "../types/Track";

const api = axios.create({
  baseURL: "http://localhost:3001/api",
});

// GET all
export const getTracks = () => api.get<Track[]>("/tracks");

// Create
export const createTrack = (data: FormData) =>
  api.post("/tracks", data, {
    headers: { "Content-Type": "multipart/form-data" }
  });

// UPDATE metadata
export const updateTrack = (id: string, data: Partial<Track>) =>
  api.put(`/tracks/${id}`, data);

//delete
export const deleteTrack = (id: string) =>
  api.delete(`/tracks/${id}`);

//stream -> url
export const getAudioStreamUrl = (trackId: string) =>
  `http://localhost:3001/api/tracks/${trackId}/audio`;

//replace / update audio
export const uploadNewAudio = (id: string, formData: FormData) =>
  api.post(`/tracks/${id}/audio`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
