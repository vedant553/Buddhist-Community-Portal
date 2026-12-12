import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdminSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { calculateMembershipFee } from "@/lib/membership";

export async function GET() {
  await connection();
  try {
    const session = await requireAdminSession();
    const role = session.role;

    const canMembers = hasPermission(role, "VIEW_MEMBERS_GRID");
    const canCasteCert = hasPermission(role, "VIEW_CASTE_CERTIFICATE");
    const canFinance = hasPermission(role, "VIEW_FINANCE_LEDGER");
    const canVolunteers = hasPermission(role, "VIEW_VOLUNTEERS");
    const canEvents = hasPermission(role, "MANAGE_EVENTS");
    const canCases = hasPermission(role, "VIEW_HELP_CASES");
    const canGrievances = hasPermission(role, "MANAGE_GRIEVANCES");
    const canContent = hasPermission(role, "MANAGE_CONTENT");
    const canSettings =
      hasPermission(role, "MANAGE_SETTINGS") ||
      hasPermission(role, "APPROVE_TRANSPARENCY");
    const canAudit = hasPermission(role, "VIEW_AUDIT_LOGS");

    const [
      membersRaw,
      paymentsRaw,
      volunteers,
      eventRegsRaw,
      helpCasesRaw,
      grievances,
      announcements,
      opportunities,
      settings,
      auditLogs,
    ] = await Promise.all([
      canMembers
        ? prisma.member.findMany({
            include: { approver: { select: { fullName: true } } },
            orderBy: { createdAt: "desc" },
          })
        : Promise.resolve([]),
      canFinance
        ? prisma.membershipPayment.findMany({
            include: {
              member: {
                select: {
                  id: true,
                  applicationRef: true,
                  membershipId: true,
                  fullName: true,
                  district: true,
                  phone: true,
                  email: true,
                },
              },
              verifier: { select: { fullName: true } },
            },
            orderBy: { createdAt: "desc" },
          })
        : Promise.resolve([]),
      canVolunteers
        ? prisma.volunteerApplication.findMany({ orderBy: { createdAt: "desc" } })
        : Promise.resolve([]),
      canEvents
        ? prisma.eventRegistration.findMany({
            include: { event: { select: { titleEn: true, eventDate: true } } },
            orderBy: { createdAt: "desc" },
          })
        : Promise.resolve([]),
      canCases
        ? prisma.helpRequest.findMany({
            include: { assignedCaseworker: { select: { fullName: true } } },
            orderBy: { createdAt: "desc" },
          })
        : Promise.resolve([]),
      canGrievances
        ? prisma.grievanceTicket.findMany({ orderBy: { createdAt: "desc" } })
        : Promise.resolve([]),
      canContent
        ? prisma.announcement.findMany({ orderBy: { publishedAt: "desc" } })
        : Promise.resolve([]),
      canContent
        ? prisma.opportunity.findMany({ orderBy: { lastVerifiedAt: "desc" } })
        : Promise.resolve([]),
      canSettings
        ? prisma.siteSettings.findUnique({ where: { id: "singleton" } })
        : Promise.resolve(null),
      canAudit
        ? prisma.auditLog.findMany({
            include: { actor: { select: { fullName: true } } },
            orderBy: { createdAt: "desc" },
            take: 100,
          })
        : Promise.resolve([]),
    ]);

    const members = membersRaw.map((m) => {
      const fee = calculateMembershipFee({
        hasCompletedYear1: m.currentCycleYear >= 1,
        currentCycleYear: m.currentCycleYear,
      });
      return {
        id: m.id,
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
        casteCertOriginalName: canCasteCert ? m.casteCertOriginalName : "Restricted",
        casteCertMimeType: canCasteCert ? m.casteCertMimeType : null,
        approverName: m.approver?.fullName ?? null,
        eligibilityReviewedAt: m.eligibilityReviewedAt,
        eligibilityRemarks: m.eligibilityRemarks,
        createdAt: m.createdAt,
      };
    });

    const payments = paymentsRaw.map((p) => ({
      id: p.id,
      memberId: p.memberId,
      applicationRef: p.member.applicationRef,
      membershipId: p.member.membershipId,
      memberName: p.member.fullName,
      district: p.member.district,
      phone: p.member.phone,
      email: p.member.email,
      cycleType: p.cycleType,
      targetCycleYear: p.targetCycleYear,
      amountInr: p.amountInr,
      paymentMode: p.paymentMode,
      upiReferenceUtr: p.upiReferenceUtr,
      payerUpiApp: p.payerUpiApp,
      utrSubmittedAt: p.utrSubmittedAt,
      verificationStatus: p.verificationStatus,
      verifierName: p.verifier?.fullName ?? null,
      verifiedAt: p.verifiedAt,
      verificationRemarks: p.verificationRemarks,
      receiptNumber: p.receiptNumber,
      certificateNumber: p.certificateNumber,
      certificateSentAt: p.certificateSentAt,
    }));

    return NextResponse.json({
      session,
      members,
      payments,
      volunteers,
      eventRegistrations: eventRegsRaw.map((r) => ({
        ...r,
        eventTitle: r.event.titleEn,
        eventDate: r.event.eventDate,
      })),
      helpCases: helpCasesRaw.map((c) => ({
        ...c,
        caseworkerName: c.assignedCaseworker?.fullName ?? null,
      })),
      grievances,
      announcements,
      opportunities,
      settings,
      auditLogs,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("Admin dashboard GET error:", err);
    return NextResponse.json(
      { error: "Unable to load admin workspace." },
      { status: 500 },
    );
  }
}
