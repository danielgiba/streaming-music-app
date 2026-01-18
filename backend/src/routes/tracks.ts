import { Router } from "express";
import multer from "multer";

import {
    getAllTracks,
    getTrackById,
    createTrack,
    updateTrack,
    deleteTrack,
    streamAudio,
    searchTracks,
    replaceAudio
} from "../controllers/trackController";

const router = Router();
const upload = multer({ dest: "uploads/" });

//search
router.get("/search", searchTracks);

//list + create
router.get("/", getAllTracks);
router.post("/", upload.single("file"), createTrack);

//audio routes 
router.get("/:id/audio", streamAudio);
router.post("/:id/audio", upload.single("file"), replaceAudio);

//track metadata rotes
router.get("/:id", getTrackById);
router.put("/:id", updateTrack);
router.delete("/:id", deleteTrack);

export default router;
