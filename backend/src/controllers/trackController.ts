import { Request, Response } from "express";
import { getDB, getBucket } from "../config/db";
import { ObjectId } from "mongodb";
import { parseFile } from "music-metadata";
import fs from "fs";

declare global {
  namespace Express {
    interface Request {
      file?: Express.Multer.File;
    }
  }
}

//get songs

export const getAllTracks = async (req: Request, res: Response) => {
  const db = getDB();
  const tracks = await db.collection("tracks").find({}).toArray();
  res.json(tracks);
};

//get data

export const getTrackById = async (req: Request, res: Response) => {
  const db = getDB();

  try {
    const track = await db
      .collection("tracks")
      .findOne({ _id: new ObjectId(req.params.id) });

    if (!track) return res.status(404).json({ error: "Track not found" });

    res.json(track);
  } catch {
    res.status(400).json({ error: "Invalid ID" });
  }
};

//post

export const createTrack = async (req: Request, res: Response) => {
  try {
    const db = getDB();
    const bucket = getBucket();

    if (!req.file) {
      return res.status(400).json({ error: "No audio file provided" });
    }

    const audioPath = req.file.path;

    //extract metadata
    const metadata = await parseFile(audioPath);
    const common = metadata.common;

    const title = common.title || req.file.originalname.replace(".mp3", "");
    const artist = common.artist || "Unknown";
    const album = common.album || "Unknown";
    const genre = common.genre?.[0] || "Unknown";
    const year = common.year || null;
    const duration = metadata.format.duration || null;

    // upload to gridfs
    const uploadStream = bucket.openUploadStream(req.file.originalname);
    const audioData = fs.readFileSync(audioPath);

    await new Promise((resolve, reject) => {
      uploadStream.end(audioData);
      uploadStream.on("finish", resolve);
      uploadStream.on("error", reject);
    });

    const audioFileId = uploadStream.id.toString();

    fs.unlinkSync(audioPath);

    // save in db
    const track = {
      title,
      artist,
      album,
      genre,
      year,
      duration,
      audioFileId,
    };

    const result = await db.collection("tracks").insertOne(track);

    res.json({
      message: "Track uploaded successfully",
      id: result.insertedId,
      track,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Track upload failed" });
  }
};

//put / update metadata
export const updateTrack = async (req: Request, res: Response) => {
  const db = getDB();

  try {
    const result = await db.collection("tracks").updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: req.body }
    );

    if (result.matchedCount === 0)
      return res.status(404).json({ error: "Track not found" });

    res.json({ message: "Track updated successfully" });
  } catch {
    res.status(400).json({ error: "Invalid ID" });
  }
};

//delete song

export const deleteTrack = async (req: Request, res: Response) => {
  const db = getDB();
  const bucket = getBucket();

  try {
    const track = await db
      .collection("tracks")
      .findOne({ _id: new ObjectId(req.params.id) });

    if (!track) return res.status(404).json({ error: "Track not found" });

    if (track.audioFileId) {
      await bucket.delete(new ObjectId(track.audioFileId));
    }

    await db
      .collection("tracks")
      .deleteOne({ _id: new ObjectId(req.params.id) });

    res.json({ message: "Track deleted successfully" });
  } catch {
    res.status(400).json({ error: "Invalid ID" });
  }
};

// streaming audio (to play music)

export const streamAudio = async (req: Request, res: Response) => {
  const db = getDB();
  const bucket = getBucket();

  try {
    const track = await db
      .collection("tracks")
      .findOne({ _id: new ObjectId(req.params.id) });

    if (!track) return res.status(404).json({ error: "Track not found" });

    const audioId = new ObjectId(track.audioFileId);

    res.set({
      "Content-Type": "audio/mpeg",
      "Accept-Ranges": "bytes",
    });

    const stream = bucket.openDownloadStream(audioId);

    stream.on("error", () =>
      res.status(404).json({ error: "Audio not found" })
    );

    stream.pipe(res);
  } catch {
    res.status(400).json({ error: "Invalid ID" });
  }
};


// search song with full text  

export const searchTracks = async (req: Request, res: Response) => {
  try {
    const db = getDB();
    const q = req.query.q as string;

    if (!q || q.trim() === "")
      return res.status(400).json({ error: "Missing search query" });

    const result = await db
      .collection("tracks")
      .find({ $text: { $search: q } })
      .toArray();

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Search failed" });
  }
};


//post –> replace audio file  

export const replaceAudio = async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No audio file uploaded" });
        }

        const db = getDB();
        const bucket = getBucket();

        const track = await db.collection("tracks")
            .findOne({ _id: new ObjectId(req.params.id) });

        if (!track) return res.status(404).json({ error: "Track not found" });

        if (track.audioFileId) {
            const oldId = new ObjectId(track.audioFileId);

            const exists = await db.collection("fs.files").findOne({ _id: oldId });

            if (exists) {
                try {
                    await bucket.delete(oldId);
                } catch (err) {
                    console.warn("Could not delete old audio (maybe missing):", err);
                }
            }
        }

        const uploadStream = bucket.openUploadStream(req.file.originalname);
        const data = fs.readFileSync(req.file.path);

        await new Promise((resolve, reject) => {
            uploadStream.end(data);
            uploadStream.on("finish", resolve);
            uploadStream.on("error", reject);
        });

        const newAudioId = uploadStream.id.toString();

        await db.collection("tracks").updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: { audioFileId: newAudioId } }
        );

        fs.unlinkSync(req.file.path);

        res.json({ message: "Audio replaced successfully" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Audio replacement failed" });
    }
};
