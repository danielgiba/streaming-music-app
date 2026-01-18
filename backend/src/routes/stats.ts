import { Router } from "express";
import { 
    getGenreStats,
    getArtistStats,
    getLongestTracks,
    getTotalDuration,
    getRecommendations,
    getCollectionStats
} from "../controllers/statsController";

const router = Router();

router.get("/", getCollectionStats);
router.get("/genres", getGenreStats);
router.get("/artists", getArtistStats);
router.get("/longest", getLongestTracks);
router.get("/total-duration", getTotalDuration);
router.get("/recommendations", getRecommendations);

export default router;
