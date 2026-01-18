import { Schema, model } from "mongoose";

const TrackSchema = new Schema({
  title: { type: String, required: true },
  artist: { type: String, required: true },
  album: { type: String },
  genre: { type: String },
  duration: { type: Number },
  filePath: { type: String }
}, { timestamps: true });

const Track = model("Track", TrackSchema);

export default Track;
