import { NextResponse } from "next/server";

export function serializeUser(user: {
  id: string;
  username: string;
  token: string;
  isActive: boolean;
  trafficLimitBytes: bigint;
  usedBytes: bigint;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    ...user,
    trafficLimitBytes: user.trafficLimitBytes.toString(),
    usedBytes: user.usedBytes.toString(),
    expiresAt: user.expiresAt.toISOString(),
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export const jsonError = (message: string, status = 400) =>
  NextResponse.json({ error: message }, { status });
