import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import { COOKIE, JWT_SECRET } from "../config/index.js";

const clean = (email) => String(email ?? "").trim().toLowerCase();

function sendToken(res, user, status = 200) {
  const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: "1d" });
  res.cookie("token", token, { ...COOKIE, maxAge: 86400000 });
  res.status(status).json({ email: user.email });
}

export async function register(req, res) {
  const email = clean(req.body.email);
  const password = String(req.body.password ?? "");
  if (!email || password.length < 6)
    return res.status(400).json({ message: "Email and a 6+ character password are required" });
  const user = await User.create({ email, password: await bcrypt.hash(password, 10) });
  sendToken(res, user, 201);
}

export async function login(req, res) {
  const user = await User.findOne({ email: clean(req.body.email) });
  if (!user || !(await bcrypt.compare(String(req.body.password), user.password)))
    return res.status(401).json({ message: "Invalid email or password" });
  sendToken(res, user);
}

export const logout = (req, res) => res.clearCookie("token", COOKIE).sendStatus(204);
export const me = (req, res) => res.json({ email: req.user.email });
