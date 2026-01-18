import fs from "fs";
import path from "path";
import { parseFile } from "music-metadata";
import { connectDB, getDB, getBucket } from "./config/db";

(async () => {
    await connectDB();
    const db = getDB();
    const bucket = getBucket();

    const audioDir = path.join(__dirname, "..", "audio");

    const files = fs.readdirSync(audioDir).filter(f => f.endsWith(".mp3"));

    console.log(` Found ${files.length} audio files\n`);

    for (const file of files) {
        const audioPath = path.join(audioDir, file);

        console.log(` Reading metadata for: ${file}`);

        //extract metadata using ID3 tags
        const metadata = await parseFile(audioPath);
        const common = metadata.common;

        const title = common.title || file.replace(".mp3", "");
        const artist = common.artist || "Unknown";
        const album = common.album || "Unknown";
        const genre = common.genre?.[0] || "Unknown";
        const year = common.year || null;
        const duration = metadata.format.duration || null;

        //upload file to GridFS
        console.log(` Uploading audio: ${file}`);
        const uploadStream = bucket.openUploadStream(file);
        const audioBuffer = fs.readFileSync(audioPath);

        await new Promise((resolve, reject) => {
            uploadStream.end(audioBuffer);
            uploadStream.on("finish", resolve);
            uploadStream.on("error", reject);
        });

        const audioFileId = uploadStream.id.toString();

        //insert track in db
        await db.collection("tracks").insertOne({
            title,
            artist,
            album,
            genre,
            year,
            duration,
            audioFileId
        });

        console.log(` Imported: ${title} | ${artist} | ${album} | ${genre}`);
    }

    console.log("\n All tracks imported with metadata!");
    process.exit(0);
})();
