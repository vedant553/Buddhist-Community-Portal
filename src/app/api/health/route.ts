import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  await connection();
  const timestamp = new Date().toISOString();

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json(
      { status: "ok", database: "connected", timestamp },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("Health check database error:", err);
    return NextResponse.json(
      { status: "degraded", database: "unreachable", timestamp },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
