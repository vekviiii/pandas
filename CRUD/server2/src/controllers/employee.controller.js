import Employee from "../models/employee.model.js";

const notFound = (res) => res.status(404).json({ message: "Employee not found" });

export async function list(req, res) {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const asked = Number(req.query.limit);
  const limit = [10, 25, 50, 100].includes(asked) ? asked : 10;
  const [data, total] = await Promise.all([
    Employee.find().sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
    Employee.countDocuments(),
  ]);
  res.json({ data, total, totalPages: Math.max(1, Math.ceil(total / limit)) });
}

export async function create(req, res) {
  res.status(201).json(await Employee.create(req.body));
}

export async function update(req, res) {
  const doc = await Employee.findByIdAndUpdate(req.params.id, req.body,
    { new: true, runValidators: true });
  doc ? res.json(doc) : notFound(res);
}

export async function remove(req, res) {
  const doc = await Employee.findByIdAndDelete(req.params.id);
  doc ? res.sendStatus(204) : notFound(res);
}
