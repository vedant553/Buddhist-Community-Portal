import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdminSession } from "@/lib/auth";

const GrievanceUpdateSchema = z.object({
  status: z.enum(["OPEN", "UNDER_REVIEW", "ESCALATED", "RESOLVED"]),
  resolutionSummary: z.string().trim().max(1000).optional().or(z.literal("")),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireAdminSession("MANAGE_GRIEVANCES");
    const { id } = await context.params;
    const body = await request.json();
    const parsed = GrievanceUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid ticket update." }, { status: 400 });
    }

    const updated = await prisma.grievanceTicket.update({
      where: { id },
      data: {
        status: parsed.data.status,
        assignedReviewer: session.fullName,
        resolutionSummary: parsed.data.resolutionSummary || null,
        closedAt: parsed.data.status === "RESOLVED" ? new Date() : null,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorRole: session.role,
        action: "UPDATE_GRIEVANCE",
        entityType: "GrievanceTicket",
        entityId: updated.id,
        summary: `Updated ticket ${updated.ticketRef} to ${updated.status}`,
      },
    });

    return NextResponse.json({ ticket: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: "Unable to update ticket." },
      { status: 500 },
    );
  }
}
