import ExcelJS from "exceljs";
import type { AdminRole } from "@prisma/client";
import { hasPermission } from "./rbac";

export interface ExcelMemberRow {
  applicationRef: string;
  membershipId: string | null;
  fullName: string;
  nationality: string;
  communityCategory: string;
  phone: string;
  email: string | null;
  district: string;
  taluka: string | null;
  address: string;
  status: string;
  currentCycleYear: number;
  applicableFeeInr: number;
  validFrom: Date | null;
  validUntil: Date | null;
  selfDeclarationAccepted: boolean;
  privacyConsentAccepted: boolean;
  casteCertUploaded: boolean;
  approverName: string | null;
  eligibilityReviewedAt: Date | null;
  createdAt: Date;
}

export interface ExcelPaymentRow {
  receiptNumber: string | null;
  certificateNumber: string | null;
  membershipId: string | null;
  applicationRef: string;
  memberName: string;
  district: string;
  cycleType: string;
  targetCycleYear: number;
  amountInr: number;
  paymentMode: string;
  upiReferenceUtr: string | null;
  verificationStatus: string;
  utrSubmittedAt: Date | null;
  verifiedAt: Date | null;
  verifierName: string | null;
  certificateSentAt: Date | null;
  verificationRemarks: string | null;
}

export interface ExcelVolunteerRow {
  volunteerRef: string;
  fullName: string;
  phone: string;
  email: string | null;
  district: string;
  areasOfInterest: string;
  skills: string;
  availability: string;
  languages: string;
  safeguardingAgreed: boolean;
  status: string;
  assignedCoordinator: string | null;
  createdAt: Date;
}

export interface ExcelHelpCaseRow {
  caseRef: string;
  applicantName: string;
  phone: string;
  district: string;
  supportCategory: string;
  essentialSummary: string;
  status: string;
  caseworkerName: string | null;
  referralOutcome: string | null;
  closedAt: Date | null;
  createdAt: Date;
}

export interface ExcelEventRegistrationRow {
  registrationRef: string;
  eventTitle: string;
  eventDate: Date;
  district: string;
  participantName: string;
  phone: string;
  email: string | null;
  accessibilityNeeds: string | null;
  commsConsent: boolean;
  photoConsent: boolean;
  attended: boolean;
  createdAt: Date;
}

export interface ExcelGrievanceRow {
  ticketRef: string;
  ticketType: string;
  senderName: string;
  phone: string;
  district: string | null;
  category: string;
  subject: string;
  status: string;
  assignedReviewer: string | null;
  resolutionSummary: string | null;
  closedAt: Date | null;
  createdAt: Date;
}

export interface WorkbookExportDataset {
  members?: ExcelMemberRow[];
  payments?: ExcelPaymentRow[];
  volunteers?: ExcelVolunteerRow[];
  helpCases?: ExcelHelpCaseRow[];
  eventRegistrations?: ExcelEventRegistrationRow[];
  grievances?: ExcelGrievanceRow[];
}

function styleWorksheet(sheet: ExcelJS.Worksheet) {
  sheet.views = [{ state: "frozen", ySplit: 1 }];
  const headerRow = sheet.getRow(1);
  headerRow.height = 26;
  headerRow.eachCell((cell) => {
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF0F294A" },
    };
    cell.font = {
      name: "Calibri",
      size: 11,
      bold: true,
      color: { argb: "FFFFFFFF" },
    };
    cell.alignment = { vertical: "middle", horizontal: "left" };
    cell.border = {
      top: { style: "thin", color: { argb: "FF0F294A" } },
      bottom: { style: "medium", color: { argb: "FFC98A1A" } },
      left: { style: "thin", color: { argb: "FF1E3A5F" } },
      right: { style: "thin", color: { argb: "FF1E3A5F" } },
    };
  });

  if (sheet.columnCount > 0) {
    sheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1, column: sheet.columnCount },
    };
  }

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    row.height = 20;
    row.eachCell((cell) => {
      cell.font = { name: "Calibri", size: 10.5, color: { argb: "FF0F172A" } };
      cell.alignment = { vertical: "middle", wrapText: false };
      if (rowNumber % 2 === 0) {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFF8FAFC" },
        };
      }
      cell.border = {
        bottom: { style: "thin", color: { argb: "FFE2E8F0" } },
        left: { style: "thin", color: { argb: "FFE2E8F0" } },
        right: { style: "thin", color: { argb: "FFE2E8F0" } },
      };
    });
  });

  sheet.columns.forEach((column) => {
    let maxLen = 14;
    if (column.header) {
      maxLen = Math.max(maxLen, String(column.header).length + 4);
    }
    column.eachCell?.({ includeEmpty: false }, (cell) => {
      const len = String(cell.value ?? "").length + 3;
      if (len > maxLen) maxLen = len;
    });
    column.width = Math.min(maxLen, 42);
  });
}

function addMembersSheet(wb: ExcelJS.Workbook, rows: ExcelMemberRow[]) {
  const sheet = wb.addWorksheet("Members Master");
  sheet.columns = [
    { header: "Application Ref", key: "applicationRef" },
    { header: "Membership ID", key: "membershipId" },
    { header: "Full Name", key: "fullName" },
    { header: "Nationality", key: "nationality" },
    { header: "Category", key: "communityCategory" },
    { header: "Phone", key: "phone" },
    { header: "Email", key: "email" },
    { header: "District", key: "district" },
    { header: "Taluka", key: "taluka" },
    { header: "Address", key: "address" },
    { header: "Status", key: "status" },
    { header: "Cycle Year", key: "currentCycleYear" },
    {
      header: "Applicable Fee (INR)",
      key: "applicableFeeInr",
      style: { numFmt: "₹#,##0" },
    },
    { header: "Valid From", key: "validFrom", style: { numFmt: "yyyy-mm-dd" } },
    {
      header: "Valid Until",
      key: "validUntil",
      style: { numFmt: "yyyy-mm-dd" },
    },
    { header: "Self Declaration", key: "selfDeclarationAccepted" },
    { header: "DPDP Consent", key: "privacyConsentAccepted" },
    { header: "Caste Cert Uploaded", key: "casteCertUploaded" },
    { header: "Approved By", key: "approverName" },
    {
      header: "Eligibility Date",
      key: "eligibilityReviewedAt",
      style: { numFmt: "yyyy-mm-dd" },
    },
    {
      header: "Applied On",
      key: "createdAt",
      style: { numFmt: "yyyy-mm-dd" },
    },
  ];
  rows.forEach((r) =>
    sheet.addRow({
      ...r,
      membershipId: r.membershipId ?? "Pending",
      email: r.email ?? "",
      taluka: r.taluka ?? "",
      approverName: r.approverName ?? "",
      selfDeclarationAccepted: r.selfDeclarationAccepted ? "Yes" : "No",
      privacyConsentAccepted: r.privacyConsentAccepted ? "Yes" : "No",
      casteCertUploaded: r.casteCertUploaded ? "Yes" : "No",
    }),
  );
  styleWorksheet(sheet);
}

function addPaymentsSheet(wb: ExcelJS.Workbook, rows: ExcelPaymentRow[]) {
  const sheet = wb.addWorksheet("UPI Fee Ledger");
  sheet.columns = [
    { header: "Receipt No.", key: "receiptNumber" },
    { header: "Certificate No.", key: "certificateNumber" },
    { header: "Membership ID", key: "membershipId" },
    { header: "Application Ref", key: "applicationRef" },
    { header: "Member Name", key: "memberName" },
    { header: "District", key: "district" },
    { header: "Cycle Type", key: "cycleType" },
    { header: "Target Year", key: "targetCycleYear" },
    {
      header: "Amount (INR)",
      key: "amountInr",
      style: { numFmt: "₹#,##0" },
    },
    { header: "Mode", key: "paymentMode" },
    { header: "UPI Reference / UTR", key: "upiReferenceUtr" },
    { header: "Verification Status", key: "verificationStatus" },
    {
      header: "UTR Submitted",
      key: "utrSubmittedAt",
      style: { numFmt: "yyyy-mm-dd" },
    },
    {
      header: "Verified Date",
      key: "verifiedAt",
      style: { numFmt: "yyyy-mm-dd" },
    },
    { header: "Verified By", key: "verifierName" },
    {
      header: "Certificate Sent",
      key: "certificateSentAt",
      style: { numFmt: "yyyy-mm-dd" },
    },
    { header: "Remarks", key: "verificationRemarks" },
  ];
  rows.forEach((r) =>
    sheet.addRow({
      ...r,
      receiptNumber: r.receiptNumber ?? "Pending",
      certificateNumber: r.certificateNumber ?? "Pending",
      membershipId: r.membershipId ?? "Pending",
      upiReferenceUtr: r.upiReferenceUtr ?? "",
      verifierName: r.verifierName ?? "",
      verificationRemarks: r.verificationRemarks ?? "",
    }),
  );
  styleWorksheet(sheet);
}

function addVolunteersSheet(wb: ExcelJS.Workbook, rows: ExcelVolunteerRow[]) {
  const sheet = wb.addWorksheet("Volunteers Register");
  sheet.columns = [
    { header: "Volunteer Ref", key: "volunteerRef" },
    { header: "Full Name", key: "fullName" },
    { header: "Phone", key: "phone" },
    { header: "Email", key: "email" },
    { header: "District", key: "district" },
    { header: "Areas of Interest", key: "areasOfInterest" },
    { header: "Skills", key: "skills" },
    { header: "Availability", key: "availability" },
    { header: "Languages", key: "languages" },
    { header: "Safeguarding Signed", key: "safeguardingAgreed" },
    { header: "Status", key: "status" },
    { header: "Assigned Coordinator", key: "assignedCoordinator" },
    { header: "Registered On", key: "createdAt", style: { numFmt: "yyyy-mm-dd" } },
  ];
  rows.forEach((r) =>
    sheet.addRow({
      ...r,
      email: r.email ?? "",
      assignedCoordinator: r.assignedCoordinator ?? "",
      safeguardingAgreed: r.safeguardingAgreed ? "Yes" : "No",
    }),
  );
  styleWorksheet(sheet);
}

function addHelpCasesSheet(wb: ExcelJS.Workbook, rows: ExcelHelpCaseRow[]) {
  const sheet = wb.addWorksheet("Welfare Help Cases");
  sheet.columns = [
    { header: "Case Ref", key: "caseRef" },
    { header: "Applicant Name", key: "applicantName" },
    { header: "Phone", key: "phone" },
    { header: "District", key: "district" },
    { header: "Support Category", key: "supportCategory" },
    { header: "Essential Summary", key: "essentialSummary" },
    { header: "Status", key: "status" },
    { header: "Assigned Caseworker", key: "caseworkerName" },
    { header: "Referral Outcome", key: "referralOutcome" },
    { header: "Closed Date", key: "closedAt", style: { numFmt: "yyyy-mm-dd" } },
    { header: "Received On", key: "createdAt", style: { numFmt: "yyyy-mm-dd" } },
  ];
  rows.forEach((r) =>
    sheet.addRow({
      ...r,
      caseworkerName: r.caseworkerName ?? "",
      referralOutcome: r.referralOutcome ?? "",
    }),
  );
  styleWorksheet(sheet);
}

function addEventRegistrationsSheet(
  wb: ExcelJS.Workbook,
  rows: ExcelEventRegistrationRow[],
) {
  const sheet = wb.addWorksheet("Event Registrations");
  sheet.columns = [
    { header: "Registration Ref", key: "registrationRef" },
    { header: "Event Title", key: "eventTitle" },
    { header: "Event Date", key: "eventDate", style: { numFmt: "yyyy-mm-dd" } },
    { header: "District", key: "district" },
    { header: "Participant Name", key: "participantName" },
    { header: "Phone", key: "phone" },
    { header: "Email", key: "email" },
    { header: "Accessibility Needs", key: "accessibilityNeeds" },
    { header: "Comms Consent", key: "commsConsent" },
    { header: "Photo Consent", key: "photoConsent" },
    { header: "Attended", key: "attended" },
    { header: "Registered On", key: "createdAt", style: { numFmt: "yyyy-mm-dd" } },
  ];
  rows.forEach((r) =>
    sheet.addRow({
      ...r,
      email: r.email ?? "",
      accessibilityNeeds: r.accessibilityNeeds ?? "",
      commsConsent: r.commsConsent ? "Yes" : "No",
      photoConsent: r.photoConsent ? "Yes" : "No",
      attended: r.attended ? "Yes" : "No",
    }),
  );
  styleWorksheet(sheet);
}

function addGrievancesSheet(wb: ExcelJS.Workbook, rows: ExcelGrievanceRow[]) {
  const sheet = wb.addWorksheet("Grievances & Enquiries");
  sheet.columns = [
    { header: "Ticket Ref", key: "ticketRef" },
    { header: "Type", key: "ticketType" },
    { header: "Sender Name", key: "senderName" },
    { header: "Phone", key: "phone" },
    { header: "District", key: "district" },
    { header: "Category", key: "category" },
    { header: "Subject", key: "subject" },
    { header: "Status", key: "status" },
    { header: "Reviewer", key: "assignedReviewer" },
    { header: "Resolution", key: "resolutionSummary" },
    { header: "Closed Date", key: "closedAt", style: { numFmt: "yyyy-mm-dd" } },
    { header: "Received On", key: "createdAt", style: { numFmt: "yyyy-mm-dd" } },
  ];
  rows.forEach((r) =>
    sheet.addRow({
      ...r,
      district: r.district ?? "",
      assignedReviewer: r.assignedReviewer ?? "",
      resolutionSummary: r.resolutionSummary ?? "",
    }),
  );
  styleWorksheet(sheet);
}

export async function generateRoleScopedExcelBuffer(
  role: AdminRole,
  dataset: WorkbookExportDataset,
  requestedSheet?:
    | "all"
    | "members"
    | "payments"
    | "volunteers"
    | "cases"
    | "events"
    | "grievances",
): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "BAP Vidarbha Help Association Society Admin Portal";
  wb.created = new Date();

  const scope = requestedSheet ?? "all";

  if (
    (scope === "all" || scope === "members") &&
    dataset.members &&
    hasPermission(role, "EXPORT_MEMBERS_EXCEL")
  ) {
    addMembersSheet(wb, dataset.members);
  }
  if (
    (scope === "all" || scope === "payments") &&
    dataset.payments &&
    hasPermission(role, "EXPORT_FINANCE_EXCEL")
  ) {
    addPaymentsSheet(wb, dataset.payments);
  }
  if (
    (scope === "all" || scope === "volunteers") &&
    dataset.volunteers &&
    hasPermission(role, "EXPORT_VOLUNTEER_EXCEL")
  ) {
    addVolunteersSheet(wb, dataset.volunteers);
  }
  if (
    (scope === "all" || scope === "cases") &&
    dataset.helpCases &&
    hasPermission(role, "EXPORT_CASES_EXCEL")
  ) {
    addHelpCasesSheet(wb, dataset.helpCases);
  }
  if (
    (scope === "all" || scope === "events") &&
    dataset.eventRegistrations &&
    hasPermission(role, "EXPORT_EVENTS_EXCEL")
  ) {
    addEventRegistrationsSheet(wb, dataset.eventRegistrations);
  }
  if (
    (scope === "all" || scope === "grievances") &&
    dataset.grievances &&
    hasPermission(role, "EXPORT_GRIEVANCE_EXCEL")
  ) {
    addGrievancesSheet(wb, dataset.grievances);
  }

  if (wb.worksheets.length === 0) {
    const empty = wb.addWorksheet("Summary");
    empty.addRow(["No permitted records available for your role/selection."]);
  }

  const arrayBuffer = await wb.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
