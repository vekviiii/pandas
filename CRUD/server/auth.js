import { Router } from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "dev-secret"; // use env var in production
const cookie = { httpOnly: true, sameSite: "lax" };

const User = mongoose.model(
  "User",
  new mongoose.Schema({
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
  }),
);

function sendToken(res, user, status = 200) {
  const token = jwt.sign({ id: user._id, email: user.email }, SECRET, {
    expiresIn: "1d",
  });
  res.cookie("token", token, { ...cookie, maxAge: 86400000 });
  res.status(status).json({ email: user.email });
}

export function protect(req, res, next) {
  try {
    req.user = jwt.verify(req.cookies.token, SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Please log in" });
  }
}

export const authRoutes = Router();

authRoutes.post("/register", async (req, res) => {
  const { email, password } = req.body;
  if (!email || String(password ?? "").length < 6)
    return res
      .status(400)
      .json({ message: "Email and a 6+ character password are required" });
  if (await User.exists({ email: String(email).trim().toLowerCase() }))
    return res.status(409).json({ message: "Email already registered" });
  // return res.status(200).json({
  //   message:
  //     "If eligible, you'll receive an email with further instructions.",
  // });
  const user = await User.create({
    email,
    password: await bcrypt.hash(String(password), 10),
  });
  sendToken(res, user, 201);
});

authRoutes.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({
    email: String(email).trim().toLowerCase(),
  });
  if (!user || !(await bcrypt.compare(String(password), user.password)))
    return res.status(401).json({ message: "Invalid email or password" });
  sendToken(res, user);
});

authRoutes.post("/logout", (req, res) =>
  res.clearCookie("token", cookie).sendStatus(204),
);
authRoutes.get("/me", protect, (req, res) =>
  res.json({ email: req.user.email }),
);
