import { NextResponse } from "next/server";
import { clearAdminCookie } from "@/lib/auth";

export async function POST() {
  const cookie = clearAdminCookie();
  const response = NextResponse.json({ success: true });

  response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}
