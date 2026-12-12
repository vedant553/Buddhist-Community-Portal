import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdminSession } from "@/lib/auth";

const EligibilityDecisionSchema = z.object({
  decision: z.enum(["APPROVE", "REJECT"]),
  remarks: z.string().trim().max(500).optional().or(z.literal("")),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireAdminSession("APPROVE_ELIGIBILITY");
    const { id } = await context.params;
    const body = await request.json();
    const parsed = EligibilityDecisionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid eligibility decision payload." },
        { status: 400 },
      );
    }

    const member = await prisma.member.findUnique({ where: { id } });
    if (!member) {
      return NextResponse.json({ error: "Member not found." }, { status: 404 });
    }

    if (parsed.data.decision === "APPROVE") {
      const updated = await prisma.member.update({
        where: { id },
        data: {
          status: "PAYMENT_PENDING",
          approverId: session.userId,
          eligibilityReviewedAt: new Date(),
          eligibilityRemarks:
            parsed.data.remarks ||
            "Indian nationality & Caste Certificate verified. UPI payment (₹1,000) unlocked.",
        },
      });

      await prisma.auditLog.create({
        data: {
          actorId: session.userId,
          actorRole: session.role,
          action: "APPROVE_ELIGIBILITY",
          entityType: "Member",
          entityId: member.id,
          summary: `Approved eligibility for ${member.applicationRef} (${member.fullName})`,
        },
      });

      return NextResponse.json({ member: updated });
    }

    const rejected = await prisma.member.update({
      where: { id },
      data: {
        status: "REJECTED",
        approverId: session.userId,
        eligibilityReviewedAt: new Date(),
        eligibilityRemarks:
          parsed.data.remarks || "Eligibility / Caste Certificate requirements not satisfied.",
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorRole: session.role,
        action: "REJECT_ELIGIBILITY",
        entityType: "Member",
        entityId: member.id,
        summary: `Rejected application ${member.applicationRef}: ${rejected.eligibilityRemarks}`,
      },
    });

    return NextResponse.json({ member: rejected });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("Eligibility decision error:", err);
    return NextResponse.json(
      { error: "Unable to record eligibility decision." },
      { status: 500 },
    );
  }
}
