export const PORT = 5000;
export const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/practice";
export const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";
export const CLIENT_URL = "http://localhost:5173";
export const COOKIE = { httpOnly: true, sameSite: "lax" };
