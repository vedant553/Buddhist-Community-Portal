import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdminSession } from "@/lib/auth";
import {
  computeRenewalValidity,
  formatMembershipId,
  generateCertificateNumber,
  generateReceiptNumber,
} from "@/lib/membership";

const VerifyUpiSchema = z.object({
  decision: z.enum(["VERIFY", "REJECT"]),
  remarks: z.string().trim().max(500).optional().or(z.literal("")),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireAdminSession("VERIFY_UPI_PAYMENT");
    const { id } = await context.params;
    const body = await request.json();
    const parsed = VerifyUpiSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid verification decision." },
        { status: 400 },
      );
    }

    const payment = await prisma.membershipPayment.findUnique({
      where: { id },
      include: { member: true },
    });

    if (!payment) {
      return NextResponse.json({ error: "Payment record not found." }, { status: 404 });
    }

    if (payment.verificationStatus === "VERIFIED") {
      return NextResponse.json(
        { error: "This payment is already verified." },
        { status: 409 },
      );
    }

    const now = new Date();

    if (parsed.data.decision === "VERIFY") {
      const result = await prisma.$transaction(async (tx) => {
        let membershipId = payment.member.membershipId;
        if (!membershipId) {
          const existingIdCount = await tx.member.count({
            where: { membershipId: { not: null } },
          });
          membershipId = formatMembershipId(
            payment.member.district,
            now.getFullYear(),
            existingIdCount + 1,
          );
        }

        const validity = computeRenewalValidity(payment.member.validUntil, now);
        const receiptNumber = generateReceiptNumber(now);
        const certificateNumber = generateCertificateNumber(now);

        const updatedPayment = await tx.membershipPayment.update({
          where: { id: payment.id },
          data: {
            verificationStatus: "VERIFIED",
            verifierId: session.userId,
            verifiedAt: now,
            verificationRemarks:
              parsed.data.remarks || "UPI UTR reconciled against Society statement.",
            receiptNumber,
            certificateNumber,
            certificateSentAt: now,
            coverageStart: validity.validFrom,
            coverageEnd: validity.validUntil,
          },
        });

        const updatedMember = await tx.member.update({
          where: { id: payment.memberId },
          data: {
            membershipId,
            status: "ACTIVE",
            currentCycleYear: payment.targetCycleYear,
            validFrom: payment.member.validFrom ?? validity.validFrom,
            validUntil: validity.validUntil,
          },
        });

        await tx.auditLog.create({
          data: {
            actorId: session.userId,
            actorRole: session.role,
            action: "VERIFY_UPI_AND_ISSUE_CERTIFICATE",
            entityType: "MembershipPayment",
            entityId: payment.id,
            summary: `Verified UPI UTR ${payment.upiReferenceUtr} (₹${payment.amountInr}) for ${membershipId}; issued ${certificateNumber}`,
          },
        });

        return { updatedPayment, updatedMember };
      });

      return NextResponse.json(result);
    }

    // REJECT invalid UPI reference
    const rejected = await prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.membershipPayment.update({
        where: { id: payment.id },
        data: {
          verificationStatus: "REJECTED",
          verifierId: session.userId,
          verifiedAt: now,
          verificationRemarks:
            parsed.data.remarks || "UPI UTR not matched in Society bank/UPI statement.",
        },
      });

      const restoredStatus =
        payment.member.currentCycleYear === 0
          ? "PAYMENT_PENDING"
          : payment.member.validUntil &&
              payment.member.validUntil.getTime() < now.getTime()
            ? "LAPSED"
            : "ACTIVE";

      await tx.member.update({
        where: { id: payment.memberId },
        data: { status: restoredStatus },
      });

      await tx.auditLog.create({
        data: {
          actorId: session.userId,
          actorRole: session.role,
          action: "REJECT_UPI_PAYMENT",
          entityType: "MembershipPayment",
          entityId: payment.id,
          summary: `Rejected UPI UTR ${payment.upiReferenceUtr} for ${payment.member.applicationRef}`,
        },
      });

      return updatedPayment;
    });

    return NextResponse.json({ updatedPayment: rejected });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("Verify UPI error:", err);
    return NextResponse.json(
      { error: "Unable to verify UPI reference." },
      { status: 500 },
    );
  }
}
