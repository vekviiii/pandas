import { Employee } from "@/lib/models";
import { secure } from "@/lib/http";

export function GET(req: Request) {
  return secure(async () => {
    const query = new URL(req.url).searchParams;
    const page = Math.max(1, parseInt(query.get("page") ?? "") || 1);
    const asked = Number(query.get("limit"));
    const limit = [10, 25, 50, 100].includes(asked) ? asked : 10;
    const [data, total] = await Promise.all([
      Employee.find().sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
      Employee.countDocuments(),
    ]);
    return Response.json({ data, total, totalPages: Math.max(1, Math.ceil(total / limit)) });
  });
}

export function POST(req: Request) {
  return secure(async () =>
    Response.json(await Employee.create(await req.json()), { status: 201 }));
}
