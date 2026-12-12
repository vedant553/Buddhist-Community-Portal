import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdminSession } from "@/lib/auth";

const CaseUpdateSchema = z.object({
  status: z.enum(["RECEIVED", "IN_ASSESSMENT", "REFERRED", "CLOSED"]),
  caseworkerNotes: z.string().trim().max(1000).optional().or(z.literal("")),
  referralOutcome: z.string().trim().max(500).optional().or(z.literal("")),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireAdminSession("VIEW_HELP_CASES");
    const { id } = await context.params;
    const body = await request.json();
    const parsed = CaseUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid case update." }, { status: 400 });
    }

    const updated = await prisma.helpRequest.update({
      where: { id },
      data: {
        status: parsed.data.status,
        assignedCaseworkerId: session.userId,
        caseworkerNotes: parsed.data.caseworkerNotes || null,
        referralOutcome: parsed.data.referralOutcome || null,
        closedAt: parsed.data.status === "CLOSED" ? new Date() : null,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorRole: session.role,
        action: "UPDATE_HELP_CASE",
        entityType: "HelpRequest",
        entityId: updated.id,
        summary: `Updated confidential case ${updated.caseRef} to ${updated.status}`,
      },
    });

    return NextResponse.json({ helpCase: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: "Unable to update case." },
      { status: 500 },
    );
  }
}
