import { NextRequest, NextResponse } from "next/server";
import { jsonError } from "@/lib/json";
import { prisma } from "@/lib/prisma";
import { bpbUrlWithApp, personalizeSubscription } from "@/lib/subscription";

type RouteContext = {
  params: Promise<{ token: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  const { token } = await context.params;
  const user = await prisma.user.findUnique({ where: { token } });

  if (!user) {
    return jsonError("Subscription not found", 404);
  }

  if (!user.isActive) {
    return jsonError("Subscription is disabled", 403);
  }

  if (user.expiresAt.getTime() <= Date.now()) {
    return jsonError("Subscription is expired", 403);
  }

  if (user.usedBytes >= user.trafficLimitBytes) {
    return jsonError("Traffic quota is finished", 403);
  }

  const upstreamUrl = bpbUrlWithApp(request.nextUrl.searchParams.get("app"));
  let upstream: Response;

  try {
    upstream = await fetch(upstreamUrl, {
      cache: "no-store",
      headers: {
        "user-agent": request.headers.get("user-agent") || "bpb-real-panel",
      },
    });
  } catch {
    return jsonError("Could not connect to upstream BPB subscription", 502);
  }

  if (!upstream.ok) {
    return jsonError("Could not fetch upstream subscription", 502);
  }

  const raw = await upstream.text();
  const body = personalizeSubscription(raw, user.username);

  return new NextResponse(body, {
    headers: {
      "content-type":
        upstream.headers.get("content-type") || "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "profile-title": Buffer.from(`BPB - ${user.username}`).toString("base64"),
    },
  });
}
