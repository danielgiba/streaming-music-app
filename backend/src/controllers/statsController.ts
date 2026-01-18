import { Request, Response } from "express";
import { getDB } from "../config/db";

//genre count
export const getGenreStats = async (req: Request, res: Response) => {
    try {
        const db = getDB();

        const result = await db.collection("tracks").aggregate([
            { $group: { _id: "$genre", count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]).toArray();

        res.json(result);
    } catch (err) {
        console.error("GENRE ERROR:", err);
        res.status(500).json({ error: "Failed to load genre stats" });
    }
};

//artists count
export const getArtistStats = async (req: Request, res: Response) => {
    try {
        const db = getDB();

        const result = await db.collection("tracks").aggregate([
            { $group: { _id: "$artist", count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]).toArray();

        res.json(result);
    } catch (err) {
        console.error("ARTIST ERROR:", err);
        res.status(500).json({ error: "Failed to load artist stats" });
    }
};

//top 5 longest songs
export const getLongestTracks = async (req: Request, res: Response) => {
    try {
        const db = getDB();

        const result = await db.collection("tracks")
            .find({})
            .sort({ duration: -1 })
            .limit(5)
            .toArray();

        res.json(result);
    } catch (err) {
        console.error("LONGEST ERROR:", err);
        res.status(500).json({ error: "Failed to load longest tracks" });
    }
};

//total duration
export const getTotalDuration = async (req: Request, res: Response) => {
    try {
        const db = getDB();

        const agg = await db.collection("tracks").aggregate([
            { $group: { _id: null, total: { $sum: "$duration" } } }
        ]).toArray();

        const total = agg[0]?.total || 0;

        res.json({ total });
    } catch (err) {
        console.error("DURATION ERROR:", err);
        res.status(500).json({ error: "Failed to compute total duration" });
    }
};

//recommandations
export const getRecommendations = async (req: Request, res: Response) => {
    try {
        const db = getDB();

        const top = await db.collection("tracks").aggregate([
            { $group: { _id: "$genre", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 1 }
        ]).toArray();

        if (!top.length) return res.json([]);

        const genre = top[0]._id;

        const rec = await db.collection("tracks")
            .find({ genre })
            .limit(5)
            .toArray();

        res.json(rec);
    } catch (err) {
        console.error("RECOMMEND ERROR:", err);
        res.status(500).json({ error: "Failed to load recommendations" });
    }
};

//general coll stats
export const getCollectionStats = async (req: Request, res: Response) => {
    try {
        const db = getDB();
        const tracks = await db.collection("tracks").find({}).toArray();

        const totalTracks = tracks.length;
        const genres = new Set(tracks.map(t => t.genre)).size;
        const artists = new Set(tracks.map(t => t.artist)).size;

        res.json({
            totalTracks,
            genres,
            artists
        });
    } catch (err) {
        console.error("COLLECTION ERROR:", err);
        res.status(500).json({ error: "Failed to compute statistics" });
    }
};
