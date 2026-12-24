import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import { authRoutes, protect } from "./auth.js";

const app = express();
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRoutes);
app.use("/api/employees", protect);

const employeeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true }, // unique index
    role: String,
  },
  { timestamps: true },
);
// Index that matches the list's sort order
employeeSchema.index({ createdAt: -1, _id: -1 });
const Employee = mongoose.model("Employee", employeeSchema);

app.get("/api/employees", async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const asked = Number(req.query.limit);
  const limit = [10, 25, 50, 100].includes(asked) ? asked : 10;

  const [data, total] = await Promise.all([
    Employee.find()
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Employee.countDocuments(),
  ]);
  res.json({ data, total, totalPages: Math.max(1, Math.ceil(total / limit)) });
});

app.post("/api/employees", async (req, res) =>
  res.status(201).json(await Employee.create(req.body)),
);

app.put("/api/employees/:id", async (req, res) => {
  const doc = await Employee.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: "after",
    runValidators: true,
  });
  doc ? res.json(doc) : res.status(404).json({ message: "Not found" });
});

app.delete("/api/employees/:id", async (req, res) => {
  const doc = await Employee.findByIdAndDelete(req.params.id);
  doc ? res.sendStatus(204) : res.status(404).json({ message: "Not found" });
});

// Express 5 sends async errors here
app.use((err, req, res, next) => {
  const status =
    err.code === 11000
      ? 409
      : ["ValidationError", "CastError"].includes(err.name)
        ? 400
        : 500;
  res.status(status).json({ message: err.message });
});

await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/practice");
app.listen(5000, () => console.log("API on http://localhost:5000"));
