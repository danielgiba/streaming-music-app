import { Router } from "express";
import { ObjectId } from "mongodb";
import { getDB } from "../config/db";

const router = Router();

//create playlist
router.post("/", async (req, res) => {
  const db = getDB();
  const { name } = req.body;

  if (!name) return res.status(400).json({ error: "Name required" });

  const result = await db.collection("playlists").insertOne({
    name,
    trackIds: [],
    createdAt: new Date()
  });

  res.json({ id: result.insertedId });
});

//get all playlists
router.get("/", async (req, res) => {
  const db = getDB();
  const playlists = await db.collection("playlists").find({}).toArray();
  res.json(playlists);
});

// add track to playlist
router.post("/:id/add", async (req, res) => {
  const db = getDB();
  const { trackId } = req.body;

  await db.collection("playlists").updateOne(
    { _id: new ObjectId(req.params.id) },
    { $addToSet: { trackIds: trackId } }
  );

  res.json({ message: "Track added" });
});

//remove track
router.post("/:id/remove", async (req, res) => {
  const db = getDB();
  const { trackId } = req.body;

  await db.collection("playlists").updateOne(
    { _id: new ObjectId(req.params.id) },
    { $pull: { trackIds: trackId } }
  );

  res.json({ message: "Track removed" });
});

export default router;
