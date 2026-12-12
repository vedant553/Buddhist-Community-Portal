import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const ReportSchema = z.object({
  opportunityId: z.string().trim().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = ReportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid listing ID" }, { status: 400 });
    }

    await prisma.opportunity.update({
      where: { id: parsed.data.opportunityId },
      data: { reportCount: { increment: 1 } },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Could not flag listing" },
      { status: 500 },
    );
  }
}
