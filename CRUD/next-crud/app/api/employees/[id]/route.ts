import { Employee } from "@/lib/models";
import { fail, secure } from "@/lib/http";

type Ctx = { params: Promise<{ id: string }> };

export function PUT(req: Request, { params }: Ctx) {
  return secure(async () => {
    const doc = await Employee.findByIdAndUpdate((await params).id, await req.json(),
      { new: true, runValidators: true });
    return doc ? Response.json(doc) : fail("Employee not found", 404);
  });
}

export function DELETE(_: Request, { params }: Ctx) {
  return secure(async () => {
    const doc = await Employee.findByIdAndDelete((await params).id);
    return doc ? new Response(null, { status: 204 }) : fail("Employee not found", 404);
  });
}
