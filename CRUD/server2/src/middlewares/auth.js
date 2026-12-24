import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/index.js";

export function protect(req, res, next) {
  try {
    req.user = jwt.verify(req.cookies.token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Please log in" });
  }
}
