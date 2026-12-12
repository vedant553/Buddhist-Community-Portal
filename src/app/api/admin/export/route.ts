import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdminSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { calculateMembershipFee } from "@/lib/membership";
import {
  generateRoleScopedExcelBuffer,
  type WorkbookExportDataset,
} from "@/lib/excel";

export async function GET(request: Request) {
  await connection();
  try {
    const session = await requireAdminSession();
    const role = session.role;

    const url = new URL(request.url);
    const sheet = (url.searchParams.get("sheet") || "all") as
      | "all"
      | "members"
      | "payments"
      | "volunteers"
      | "cases"
      | "events"
      | "grievances";
    const districtFilter = url.searchParams.get("district")?.trim() || "";
    const statusFilter = url.searchParams.get("status")?.trim() || "";
    const categoryFilter = url.searchParams.get("category")?.trim() || "";

    const dataset: WorkbookExportDataset = {};

    if (
      (sheet === "all" || sheet === "members") &&
      hasPermission(role, "EXPORT_MEMBERS_EXCEL")
    ) {
      const members = await prisma.member.findMany({
        where: {
          ...(districtFilter ? { district: districtFilter } : {}),
          ...(statusFilter ? { status: statusFilter as never } : {}),
          ...(categoryFilter
            ? { communityCategory: categoryFilter as never }
            : {}),
        },
        include: { approver: { select: { fullName: true } } },
        orderBy: { createdAt: "desc" },
      });

      dataset.members = members.map((m) => {
        const fee = calculateMembershipFee({
          hasCompletedYear1: m.currentCycleYear >= 1,
          currentCycleYear: m.currentCycleYear,
        });
        return {
          applicationRef: m.applicationRef,
          membershipId: m.membershipId,
          fullName: m.fullName,
          nationality: m.nationality,
          communityCategory: m.communityCategory,
          phone: m.phone,
          email: m.email,
          district: m.district,
          taluka: m.taluka,
          address: m.address,
          status: m.status,
          currentCycleYear: m.currentCycleYear,
          applicableFeeInr: fee.amountInr,
          validFrom: m.validFrom,
          validUntil: m.validUntil,
          selfDeclarationAccepted: m.selfDeclarationAccepted,
          privacyConsentAccepted: m.privacyConsentAccepted,
          casteCertUploaded: Boolean(m.casteCertStorageKey),
          approverName: m.approver?.fullName ?? null,
          eligibilityReviewedAt: m.eligibilityReviewedAt,
          createdAt: m.createdAt,
        };
      });
    }

    if (
      (sheet === "all" || sheet === "payments") &&
      hasPermission(role, "EXPORT_FINANCE_EXCEL")
    ) {
      const payments = await prisma.membershipPayment.findMany({
        include: {
          member: {
            select: {
              applicationRef: true,
              membershipId: true,
              fullName: true,
              district: true,
            },
          },
          verifier: { select: { fullName: true } },
        },
        orderBy: { createdAt: "desc" },
      });

      dataset.payments = payments.map((p) => ({
        receiptNumber: p.receiptNumber,
        certificateNumber: p.certificateNumber,
        membershipId: p.member.membershipId,
        applicationRef: p.member.applicationRef,
        memberName: p.member.fullName,
        district: p.member.district,
        cycleType: p.cycleType,
        targetCycleYear: p.targetCycleYear,
        amountInr: p.amountInr,
        paymentMode: p.paymentMode,
        upiReferenceUtr: p.upiReferenceUtr,
        verificationStatus: p.verificationStatus,
        utrSubmittedAt: p.utrSubmittedAt,
        verifiedAt: p.verifiedAt,
        verifierName: p.verifier?.fullName ?? null,
        certificateSentAt: p.certificateSentAt,
        verificationRemarks: p.verificationRemarks,
      }));
    }

    if (
      (sheet === "all" || sheet === "volunteers") &&
      hasPermission(role, "EXPORT_VOLUNTEER_EXCEL")
    ) {
      dataset.volunteers = await prisma.volunteerApplication.findMany({
        where: districtFilter ? { district: districtFilter } : undefined,
        orderBy: { createdAt: "desc" },
      });
    }

    if (
      (sheet === "all" || sheet === "cases") &&
      hasPermission(role, "EXPORT_CASES_EXCEL")
    ) {
      const cases = await prisma.helpRequest.findMany({
        include: { assignedCaseworker: { select: { fullName: true } } },
        orderBy: { createdAt: "desc" },
      });
      dataset.helpCases = cases.map((c) => ({
        caseRef: c.caseRef,
        applicantName: c.applicantName,
        phone: c.phone,
        district: c.district,
        supportCategory: c.supportCategory,
        essentialSummary: c.essentialSummary,
        status: c.status,
        caseworkerName: c.assignedCaseworker?.fullName ?? null,
        referralOutcome: c.referralOutcome,
        closedAt: c.closedAt,
        createdAt: c.createdAt,
      }));
    }

    if (
      (sheet === "all" || sheet === "events") &&
      hasPermission(role, "EXPORT_EVENTS_EXCEL")
    ) {
      const regs = await prisma.eventRegistration.findMany({
        include: { event: { select: { titleEn: true, eventDate: true } } },
        orderBy: { createdAt: "desc" },
      });
      dataset.eventRegistrations = regs.map((r) => ({
        registrationRef: r.registrationRef,
        eventTitle: r.event.titleEn,
        eventDate: r.event.eventDate,
        district: r.district,
        participantName: r.participantName,
        phone: r.phone,
        email: r.email,
        accessibilityNeeds: r.accessibilityNeeds,
        commsConsent: r.commsConsent,
        photoConsent: r.photoConsent,
        attended: r.attended,
        createdAt: r.createdAt,
      }));
    }

    if (
      (sheet === "all" || sheet === "grievances") &&
      hasPermission(role, "EXPORT_GRIEVANCE_EXCEL")
    ) {
      dataset.grievances = await prisma.grievanceTicket.findMany({
        orderBy: { createdAt: "desc" },
      });
    }

    const buffer = await generateRoleScopedExcelBuffer(role, dataset, sheet);

    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorRole: session.role,
        action: "EXPORT_EXCEL",
        entityType: "Workbook",
        entityId: sheet,
        summary: `Exported .xlsx workbook (${sheet})`,
      },
    });

    const dateStamp = new Date().toISOString().slice(0, 10);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="BAP-Vidarbha-${sheet}-${dateStamp}.xlsx"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("Excel export error:", err);
    return NextResponse.json(
      { error: "Unable to export Excel workbook." },
      { status: 500 },
    );
  }
}
