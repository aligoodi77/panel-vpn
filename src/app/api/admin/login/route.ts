import { NextRequest, NextResponse } from "next/server";
import { adminCookie, signAdminToken } from "@/lib/auth";
import { jsonError } from "@/lib/json";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const username = String(body?.username || "");
  const password = String(body?.password || "");

  if (
    username !== process.env.ADMIN_USERNAME ||
    password !== process.env.ADMIN_PASSWORD
  ) {
    return jsonError("Invalid username or password", 401);
  }

  const token = signAdminToken(username);
  const cookie = adminCookie(token);
  const response = NextResponse.json({ success: true });

  response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}
