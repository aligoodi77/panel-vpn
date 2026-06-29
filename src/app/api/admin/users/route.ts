import { NextRequest, NextResponse } from "next/server";
import { getAdminFromRequest } from "@/lib/auth";
import { jsonError, serializeUser } from "@/lib/json";
import { prisma } from "@/lib/prisma";
import { gbToBytes, parsePositiveGb } from "@/lib/traffic";
import { createUserToken } from "@/lib/tokens";

export async function GET(request: NextRequest) {
  if (!getAdminFromRequest(request)) {
    return jsonError("Unauthorized", 401);
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ users: users.map(serializeUser) });
}

export async function POST(request: NextRequest) {
  if (!getAdminFromRequest(request)) {
    return jsonError("Unauthorized", 401);
  }

  const body = await request.json().catch(() => null);
  const username = String(body?.username || "").trim();
  const expiresAt = new Date(String(body?.expiresAt || ""));

  if (!username) {
    return jsonError("username is required");
  }

  if (Number.isNaN(expiresAt.getTime())) {
    return jsonError("expiresAt must be a valid date");
  }

  try {
    const trafficLimitGb = parsePositiveGb(body?.trafficLimitGb);
    const user = await prisma.user.create({
      data: {
        username,
        token: createUserToken(),
        trafficLimitBytes: gbToBytes(trafficLimitGb),
        expiresAt,
      },
    });

    return NextResponse.json({ user: serializeUser(user) }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return jsonError(error.message);
    }

    return jsonError("Could not create user");
  }
}
