import { getDB } from "./db";

export const createIndexes = async () => {
    const db = getDB();

    //text index for full text search
    await db.collection("tracks").createIndex({
        title: "text",
        artist: "text",
        album: "text"
    });

    //compound index for fast filtering
    await db.collection("tracks").createIndex({
        genre: 1,
        artist: 1
    });

    console.log("Indexes created successfully");
};
