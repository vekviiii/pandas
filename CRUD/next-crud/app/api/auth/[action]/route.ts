import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "@/lib/models";
import { SECRET, fail, getUser, handle } from "@/lib/http";

type Ctx = { params: Promise<{ action: string }> };

export async function GET(_: Request, { params }: Ctx) {
  if ((await params).action !== "me") return fail("Not found", 404);
  const user = await getUser();
  return user ? Response.json({ email: user.email }) : fail("Please log in", 401);
}

export async function POST(req: Request, { params }: Ctx) {
  const { action } = await params;
  const jar = await cookies();
  if (action === "logout") {
    jar.delete("token");
    return new Response(null, { status: 204 });
  }
  if (action !== "login" && action !== "register") return fail("Not found", 404);

  return handle(async () => {
    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const user = await User.findOne({ email });

    if (action === "register") {
      if (!email || password.length < 6)
        return fail("Email and a 6+ character password are required", 400);
      if (user) return fail("Email already registered", 409);
      await User.create({ email, password: await bcrypt.hash(password, 10) });
    } else if (!user || !(await bcrypt.compare(password, user.password))) {
      return fail("Invalid email or password", 401);
    }

    const token = jwt.sign({ email }, SECRET, { expiresIn: "1d" });
    jar.set("token", token, { httpOnly: true, sameSite: "lax", maxAge: 86400 });
    return Response.json({ email });
  });
}
