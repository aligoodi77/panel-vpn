import { NextRequest, NextResponse } from "next/server";
import { getAdminFromRequest } from "@/lib/auth";
import { jsonError, serializeUser } from "@/lib/json";
import { prisma } from "@/lib/prisma";
import { gbToBytes, parsePositiveGb } from "@/lib/traffic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  if (!getAdminFromRequest(request)) {
    return jsonError("Unauthorized", 401);
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const data: {
    username?: string;
    isActive?: boolean;
    trafficLimitBytes?: bigint;
    usedBytes?: bigint;
    expiresAt?: Date;
  } = {};

  if (typeof body?.username === "string") {
    data.username = body.username.trim();
  }

  if (typeof body?.isActive === "boolean") {
    data.isActive = body.isActive;
  }

  if (body?.trafficLimitGb !== undefined) {
    data.trafficLimitBytes = gbToBytes(parsePositiveGb(body.trafficLimitGb));
  }

  if (body?.usedGb !== undefined) {
    const usedGb = Number(body.usedGb);

    if (!Number.isFinite(usedGb) || usedGb < 0) {
      return jsonError("usedGb must be zero or a positive number");
    }

    data.usedBytes = gbToBytes(usedGb);
  }

  if (body?.expiresAt !== undefined) {
    const expiresAt = new Date(String(body.expiresAt));

    if (Number.isNaN(expiresAt.getTime())) {
      return jsonError("expiresAt must be a valid date");
    }

    data.expiresAt = expiresAt;
  }

  try {
    const user = await prisma.user.update({
      where: { id },
      data,
    });

    return NextResponse.json({ user: serializeUser(user) });
  } catch {
    return jsonError("User not found", 404);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  if (!getAdminFromRequest(request)) {
    return jsonError("Unauthorized", 401);
  }

  const { id } = await context.params;

  try {
    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return jsonError("User not found", 404);
  }
}
