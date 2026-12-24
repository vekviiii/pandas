import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { connectDB } from "./db";

export const SECRET = process.env.JWT_SECRET || "dev-secret";
export const fail = (message: string, status: number) => Response.json({ message }, { status });

export async function getUser() {
  try {
    const token = (await cookies()).get("token")!.value;
    return jwt.verify(token, SECRET) as { email: string };
  } catch {
    return null;
  }
}

// Connects to the DB and turns errors into JSON responses
export async function handle(fn: () => Promise<Response>) {
  try {
    await connectDB();
    return await fn();
  } catch (e) {
    const err = e as Error & { code?: number };
    if (err.code === 11000) return fail("Email already exists", 409);
    const bad = ["ValidationError", "CastError", "SyntaxError"].includes(err.name);
    return fail(err.message, bad ? 400 : 500);
  }
}

// Same as handle, but only for logged-in users
export async function secure(fn: () => Promise<Response>) {
  if (!(await getUser())) return fail("Please log in", 401);
  return handle(fn);
}
