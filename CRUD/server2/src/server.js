import mongoose from "mongoose";
import app from "./app.js";
import { MONGODB_URI, PORT } from "./config/index.js";

await mongoose.connect(MONGODB_URI);
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
