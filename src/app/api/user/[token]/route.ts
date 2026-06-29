import { NextResponse } from "next/server";
import { jsonError } from "@/lib/json";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ token: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { token } = await context.params;
  const user = await prisma.user.findUnique({ where: { token } });

  if (!user) {
    return jsonError("User not found", 404);
  }

  return NextResponse.json({
    user: {
      username: user.username,
      isActive: user.isActive,
      trafficLimitBytes: user.trafficLimitBytes.toString(),
      usedBytes: user.usedBytes.toString(),
      expiresAt: user.expiresAt.toISOString(),
    },
  });
}
