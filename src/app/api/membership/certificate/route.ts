import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { generateMembershipCertificatePdf } from "@/lib/certificate";
import { getSiteSettings } from "@/lib/site-data";

export async function GET(request: Request) {
  await connection();
  try {
    const url = new URL(request.url);
    const paymentId = url.searchParams.get("paymentId")?.trim() ?? "";
    const ref = url.searchParams.get("ref")?.trim().toUpperCase() ?? "";
    const phone = url.searchParams.get("phone")?.trim() ?? "";

    if (!paymentId) {
      return NextResponse.json(
        { error: "paymentId is required" },
        { status: 400 },
      );
    }

    const payment = await prisma.membershipPayment.findUnique({
      where: { id: paymentId },
      include: {
        member: true,
        verifier: { select: { fullName: true } },
      },
    });

    if (!payment || payment.verificationStatus !== "VERIFIED") {
      return NextResponse.json(
        { error: "Verified payment / certificate not found." },
        { status: 404 },
      );
    }

    // Either an authorised admin OR the verified member matching ref + phone
    const adminSession = await getAdminSession();
    const adminAllowed =
      adminSession &&
      (hasPermission(adminSession.role, "ISSUE_CERTIFICATE") ||
        hasPermission(adminSession.role, "VIEW_FINANCE_LEDGER") ||
        hasPermission(adminSession.role, "APPROVE_ELIGIBILITY"));

    const memberMatches =
      ref &&
      phone.length >= 8 &&
      (payment.member.applicationRef === ref ||
        payment.member.membershipId === ref) &&
      payment.member.phone.slice(-10) === phone.slice(-10);

    if (!adminAllowed && !memberMatches) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const settings = await getSiteSettings();
    const pdfBuffer = await generateMembershipCertificatePdf({
      societyName: settings.societyLegalNameEn,
      registrationNumber: settings.registrationNumber,
      registeredAddress: settings.registeredAddressEn,
      membershipId: payment.member.membershipId ?? payment.member.applicationRef,
      certificateNumber:
        payment.certificateNumber ?? `CERT-${payment.id.slice(-8).toUpperCase()}`,
      receiptNumber:
        payment.receiptNumber ?? `RCPT-${payment.id.slice(-8).toUpperCase()}`,
      memberName: payment.member.fullName,
      nationality: payment.member.nationality,
      communityCategory: payment.member.communityCategory,
      district: payment.member.district,
      cycleYear: payment.targetCycleYear,
      amountInr: payment.amountInr,
      upiReferenceUtr: payment.upiReferenceUtr ?? "VERIFIED",
      validFrom: payment.coverageStart ?? payment.member.validFrom ?? new Date(),
      validUntil:
        payment.coverageEnd ?? payment.member.validUntil ?? new Date(),
      issuedAt: payment.certificateSentAt ?? payment.verifiedAt ?? new Date(),
      verifiedByName: payment.verifier?.fullName ?? "Finance Reviewer",
    });

    const filename = `BAPV-Membership-Certificate-${
      payment.member.membershipId ?? payment.member.applicationRef
    }.pdf`;

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Certificate PDF error:", err);
    return NextResponse.json(
      { error: "Unable to generate certificate PDF." },
      { status: 500 },
    );
  }
}
