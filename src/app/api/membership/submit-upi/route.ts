import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  calculateMembershipFee,
  isValidUpiReference,
  normalizeUpiReference,
} from "@/lib/membership";

const SubmitUpiSchema = z.object({
  ref: z.string().trim().min(4),
  phone: z.string().trim().min(8),
  upiReferenceUtr: z.string().trim().min(8).max(30),
  payerUpiApp: z.string().trim().max(60).optional().or(z.literal("")),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = SubmitUpiSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            "Please provide reference ID, registered phone number, and a valid UPI UTR reference (8–30 alphanumeric characters).",
        },
        { status: 400 },
      );
    }

    const ref = parsed.data.ref.toUpperCase();
    const utr = normalizeUpiReference(parsed.data.upiReferenceUtr);
    if (!isValidUpiReference(utr)) {
      return NextResponse.json(
        { error: "Invalid UPI Reference / UTR format (expected 8–30 letters/digits)." },
        { status: 400 },
      );
    }

    const existingUtr = await prisma.membershipPayment.findUnique({
      where: { upiReferenceUtr: utr },
    });
    if (existingUtr) {
      return NextResponse.json(
        { error: "This UPI Reference / UTR has already been submitted." },
        { status: 409 },
      );
    }

    const member = await prisma.member.findFirst({
      where: {
        OR: [{ applicationRef: ref }, { membershipId: ref }],
      },
      include: {
        payments: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!member || member.phone.slice(-10) !== parsed.data.phone.slice(-10)) {
      return NextResponse.json(
        { error: "No matching member record found for those details." },
        { status: 404 },
      );
    }

    if (member.status === "PENDING_ELIGIBILITY") {
      return NextResponse.json(
        {
          error:
            "Your application is still awaiting Office-bearer eligibility approval. Payment opens only after eligibility verification.",
        },
        { status: 400 },
      );
    }

    if (member.status === "REJECTED") {
      return NextResponse.json(
        { error: "Rejected applications cannot submit membership payment." },
        { status: 400 },
      );
    }

    const pendingPayment = member.payments.find(
      (p) => p.verificationStatus === "PENDING_FINANCE_REVIEW",
    );
    if (pendingPayment) {
      return NextResponse.json(
        {
          error: `UPI Reference ${pendingPayment.upiReferenceUtr} is already awaiting Finance Reviewer verification.`,
        },
        { status: 409 },
      );
    }

    const hasCompletedYear1 = member.currentCycleYear >= 1;
    const fee = calculateMembershipFee({
      hasCompletedYear1,
      currentCycleYear: member.currentCycleYear,
    });

    const awaitingPayment = member.payments.find(
      (p) => p.verificationStatus === "AWAITING_UTR",
    );

    const payment = awaitingPayment
      ? await prisma.membershipPayment.update({
          where: { id: awaitingPayment.id },
          data: {
            upiReferenceUtr: utr,
            payerUpiApp: parsed.data.payerUpiApp || null,
            utrSubmittedAt: new Date(),
            verificationStatus: "PENDING_FINANCE_REVIEW",
          },
        })
      : await prisma.membershipPayment.create({
          data: {
            memberId: member.id,
            cycleType: fee.cycleType,
            targetCycleYear: fee.targetCycleYear,
            amountInr: fee.amountInr,
            paymentMode: "UPI",
            upiReferenceUtr: utr,
            payerUpiApp: parsed.data.payerUpiApp || null,
            utrSubmittedAt: new Date(),
            verificationStatus: "PENDING_FINANCE_REVIEW",
          },
        });

    await prisma.member.update({
      where: { id: member.id },
      data: {
        status: "PENDING_FINANCE_REVIEW",
      },
    });

    return NextResponse.json(
      {
        paymentId: payment.id,
        amountInr: payment.amountInr,
        cycleType: payment.cycleType,
        upiReferenceUtr: payment.upiReferenceUtr,
        message:
          "UPI reference submitted. Our Finance Reviewer will verify it and send your Membership Certificate.",
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Submit UPI POST error:", err);
    return NextResponse.json(
      { error: "Unable to record UPI reference." },
      { status: 500 },
    );
  }
}
