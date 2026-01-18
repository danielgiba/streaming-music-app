import { MongoClient, Db, GridFSBucket } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const client = new MongoClient(process.env.MONGO_URI!);

let db: Db;
let bucket: GridFSBucket;

export const connectDB = async () => {
    await client.connect();
    db = client.db("musicdb");   
    bucket = new GridFSBucket(db, { bucketName: "audioFiles" });
    console.log("MongoDB connected to musicdb");
};

export const getDB = () => db;
export const getBucket = () => bucket;
