import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateMembershipFee } from "@/lib/membership";
import { getSiteSettings } from "@/lib/site-data";

export async function GET(request: Request) {
  await connection();
  try {
    const url = new URL(request.url);
    const ref = url.searchParams.get("ref")?.trim().toUpperCase() ?? "";
    const phone = url.searchParams.get("phone")?.trim() ?? "";

    if (!ref || phone.length < 8) {
      return NextResponse.json(
        {
          error:
            "Enter both your Application Reference / Membership ID and registered mobile number.",
        },
        { status: 400 },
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

    if (!member || member.phone.slice(-10) !== phone.slice(-10)) {
      return NextResponse.json(
        {
          error:
            "No matching application or membership record found for those details.",
        },
        { status: 404 },
      );
    }

    const settings = await getSiteSettings();
    const hasCompletedYear1 = member.currentCycleYear >= 1;
    const nextFee = calculateMembershipFee({
      hasCompletedYear1,
      currentCycleYear: member.currentCycleYear,
    });

    const latestPayment = member.payments[0] ?? null;
    const amountForDeepLink =
      member.status === "PAYMENT_PENDING" || !hasCompletedYear1
        ? 1000
        : 600;

    const upiDeepLink = `upi://pay?pa=${encodeURIComponent(
      settings.societyUpiId,
    )}&pn=${encodeURIComponent(
      settings.societyUpiName,
    )}&am=${amountForDeepLink}&cu=INR&tn=${encodeURIComponent(
      member.membershipId || member.applicationRef,
    )}`;

    return NextResponse.json({
      applicationRef: member.applicationRef,
      membershipId: member.membershipId,
      fullName: member.fullName,
      district: member.district,
      communityCategory: member.communityCategory,
      status: member.status,
      eligibilityRemarks: member.eligibilityRemarks,
      currentCycleYear: member.currentCycleYear,
      validFrom: member.validFrom,
      validUntil: member.validUntil,
      applicableFee: nextFee,
      societyUpiId: settings.societyUpiId,
      societyUpiName: settings.societyUpiName,
      upiDeepLink,
      latestPayment: latestPayment
        ? {
            id: latestPayment.id,
            amountInr: latestPayment.amountInr,
            cycleType: latestPayment.cycleType,
            targetCycleYear: latestPayment.targetCycleYear,
            upiReferenceUtr: latestPayment.upiReferenceUtr,
            verificationStatus: latestPayment.verificationStatus,
            verificationRemarks: latestPayment.verificationRemarks,
            receiptNumber: latestPayment.receiptNumber,
            certificateNumber: latestPayment.certificateNumber,
            certificateSentAt: latestPayment.certificateSentAt,
          }
        : null,
      verifiedPayments: member.payments
        .filter((p) => p.verificationStatus === "VERIFIED")
        .map((p) => ({
          id: p.id,
          amountInr: p.amountInr,
          targetCycleYear: p.targetCycleYear,
          receiptNumber: p.receiptNumber,
          certificateNumber: p.certificateNumber,
          verifiedAt: p.verifiedAt,
        })),
    });
  } catch (err) {
    console.error("Membership status GET error:", err);
    return NextResponse.json(
      { error: "Unable to look up membership status." },
      { status: 500 },
    );
  }
}
