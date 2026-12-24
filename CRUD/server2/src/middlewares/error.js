export default function errorHandler(err, req, res, next) {
  if (err.code === 11000) return res.status(409).json({ message: "Email already exists" });
  const bad = ["ValidationError", "CastError"].includes(err.name);
  res.status(bad ? 400 : 500).json({ message: err.message });
}
