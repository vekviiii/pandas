import mongoose from "mongoose";

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true },
  role: String,
}, { timestamps: true });
schema.index({ createdAt: -1, _id: -1 });

export default mongoose.model("Employee", schema);
