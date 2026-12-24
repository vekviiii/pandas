import mongoose from "mongoose";

const URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/practice";
const cache = globalThis as unknown as { db?: Promise<typeof mongoose> };

// Reuse one connection across requests and hot reloads
export function connectDB() {
  cache.db ??= mongoose.connect(URI).catch((err) => {
    cache.db = undefined;
    throw err;
  });
  return cache.db;
}
