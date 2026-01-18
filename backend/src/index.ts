import express from "express";
import cors from "cors";
import { connectDB } from "./config/db";
import tracksRouter from "./routes/tracks";
import statsRoutes from "./routes/stats";
import { createIndexes } from "./config/indexes";
import playlistsRouter from "./routes/playlists";

const app = express();
app.use(cors());
app.use(express.json());

//routes
app.use("/api/tracks", tracksRouter);
//pp.use("/api/stats", statsRouter);
app.use("/api/playlists", playlistsRouter);
app.use("/api/stats", statsRoutes);

//connect + start server
connectDB().then(async () => {
    await createIndexes();

    app.listen(3001, () => {
        console.log("Server running at http://localhost:3001");
    });
});
