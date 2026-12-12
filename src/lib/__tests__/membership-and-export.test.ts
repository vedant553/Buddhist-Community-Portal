import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import {
  calculateMembershipFee,
  computeRenewalValidity,
  isValidUpiReference,
  validateCasteCertificateFile,
  validateMembershipEligibility,
} from "../membership";
import { hasPermission } from "../rbac";
import { generateRoleScopedExcelBuffer } from "../excel";
import { generateMembershipCertificatePdf } from "../certificate";

describe("Membership Eligibility Rules", () => {
  it("accepts Indian + Buddhist or Mahar with all required consents", () => {
    const res1 = validateMembershipEligibility({
      nationality: "Indian",
      communityCategory: "BUDDHIST",
      selfDeclarationAccepted: true,
      privacyConsentAccepted: true,
      codeOfConductAccepted: true,
    });
    expect(res1.valid).toBe(true);

    const res2 = validateMembershipEligibility({
      nationality: "indian",
      communityCategory: "mahar",
      selfDeclarationAccepted: true,
      privacyConsentAccepted: true,
      codeOfConductAccepted: true,
    });
    expect(res2.valid).toBe(true);
  });

  it("rejects non-Indian nationality or non-eligible category", () => {
    const res = validateMembershipEligibility({
      nationality: "Other",
      communityCategory: "OTHER",
      selfDeclarationAccepted: true,
      privacyConsentAccepted: true,
      codeOfConductAccepted: true,
    });
    expect(res.valid).toBe(false);
    expect(res.errors.length).toBe(2);
  });

  it("validates Caste Certificate file size and MIME type", () => {
    expect(
      validateCasteCertificateFile({ size: 200_000, type: "application/pdf" }).valid,
    ).toBe(true);
    expect(
      validateCasteCertificateFile({ size: 6 * 1024 * 1024, type: "image/jpeg" }).valid,
    ).toBe(false);
    expect(
      validateCasteCertificateFile({ size: 50_000, type: "application/zip" }).valid,
    ).toBe(false);
  });
});

describe("Tiered Fee Logic (₹1,000 Year 1 / ₹600 Renewal & Lapsed)", () => {
  it("charges ₹1,000 for first-year applicants", () => {
    const fee = calculateMembershipFee({
      hasCompletedYear1: false,
      currentCycleYear: 0,
    });
    expect(fee.amountInr).toBe(1000);
    expect(fee.cycleType).toBe("INITIAL_YEAR_1");
    expect(fee.targetCycleYear).toBe(1);
  });

  it("charges ₹600 for Year 2+ and lapsed returning members", () => {
    const year2 = calculateMembershipFee({
      hasCompletedYear1: true,
      currentCycleYear: 1,
    });
    expect(year2.amountInr).toBe(600);
    expect(year2.cycleType).toBe("RENEWAL_YEAR_2_PLUS");
    expect(year2.targetCycleYear).toBe(2);

    const year4 = calculateMembershipFee({
      hasCompletedYear1: true,
      currentCycleYear: 3,
    });
    expect(year4.amountInr).toBe(600);
    expect(year4.targetCycleYear).toBe(4);
  });

  it("computes +1 year validity cleanly for active and lapsed dates", () => {
    const now = new Date("2026-12-13T00:00:00Z");
    const past = new Date("2025-01-12T00:00:00Z");
    const lapsedResult = computeRenewalValidity(past, now);
    expect(lapsedResult.validUntil.getFullYear()).toBe(2027);

    const future = new Date("2027-03-01T00:00:00Z");
    const activeResult = computeRenewalValidity(future, now);
    expect(activeResult.validUntil.getFullYear()).toBe(2028);
  });

  it("validates UPI UTR reference formatting", () => {
    expect(isValidUpiReference(" 634512890456 ")).toBe(true);
    expect(isValidUpiReference("123")).toBe(false);
  });
});

describe("RBAC Isolation & Role-Scoped Excel Export", () => {
  it("enforces strict separation between Approver, Finance Reviewer, and Caseworker", () => {
    expect(hasPermission("APPROVER", "VIEW_CASTE_CERTIFICATE")).toBe(true);
    expect(hasPermission("APPROVER", "APPROVE_ELIGIBILITY")).toBe(true);
    expect(hasPermission("APPROVER", "VERIFY_UPI_PAYMENT")).toBe(false);

    expect(hasPermission("FINANCE_REVIEWER", "VERIFY_UPI_PAYMENT")).toBe(true);
    expect(hasPermission("FINANCE_REVIEWER", "VIEW_CASTE_CERTIFICATE")).toBe(false);
    expect(hasPermission("FINANCE_REVIEWER", "VIEW_HELP_CASES")).toBe(false);
    expect(hasPermission("FINANCE_REVIEWER", "EXPORT_CASES_EXCEL")).toBe(false);

    expect(hasPermission("WELFARE_CASEWORKER", "VIEW_HELP_CASES")).toBe(true);
    expect(hasPermission("WELFARE_CASEWORKER", "VIEW_MEMBERS_GRID")).toBe(false);
  });

  it("generates a readable .xlsx workbook respecting role boundaries", async () => {
    const buffer = await generateRoleScopedExcelBuffer(
      "FINANCE_REVIEWER",
      {
        members: [
          {
            applicationRef: "APP-2026-100102",
            membershipId: "BAPV-AMT-2026-0001",
            fullName: "Savita Ingle",
            nationality: "Indian",
            communityCategory: "MAHAR",
            phone: "9422133445",
            email: null,
            district: "Amravati",
            taluka: "Amravati",
            address: "Rajapeth",
            status: "ACTIVE",
            currentCycleYear: 1,
            applicableFeeInr: 600,
            validFrom: new Date("2026-12-13"),
            validUntil: new Date("2027-12-13"),
            selfDeclarationAccepted: true,
            privacyConsentAccepted: true,
            casteCertUploaded: true,
            approverName: "Adv. Pradnya Gaikwad",
            eligibilityReviewedAt: new Date("2026-12-10"),
            createdAt: new Date("2026-12-09"),
          },
        ],
        payments: [
          {
            receiptNumber: "RCPT-202612-11223",
            certificateNumber: "CERT-BAPV-2026-991100",
            membershipId: "BAPV-AMT-2026-0001",
            applicationRef: "APP-2026-100102",
            memberName: "Savita Ingle",
            district: "Amravati",
            cycleType: "INITIAL_YEAR_1",
            targetCycleYear: 1,
            amountInr: 1000,
            paymentMode: "UPI",
            upiReferenceUtr: "634512890456",
            verificationStatus: "VERIFIED",
            utrSubmittedAt: new Date("2026-12-11"),
            verifiedAt: new Date("2026-12-13"),
            verifierName: "CA Milind Wasnik",
            certificateSentAt: new Date("2026-12-13"),
            verificationRemarks: "Matched",
          },
        ],
        helpCases: [
          {
            caseRef: "HELP-2026-0001",
            applicantName: "Confidential Beneficiary",
            phone: "9999999999",
            district: "Wardha",
            supportCategory: "Welfare",
            essentialSummary: "Sensitive details",
            status: "RECEIVED",
            caseworkerName: null,
            referralOutcome: null,
            closedAt: null,
            createdAt: new Date(),
          },
        ],
      },
      "all",
    );

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buffer as unknown as ArrayBuffer);

    const names = wb.worksheets.map((w) => w.name);
    expect(names).toContain("Members Master");
    expect(names).toContain("UPI Fee Ledger");
    // Crucial DPDP isolation check: Finance Reviewer must NOT receive Welfare Help Cases
    expect(names).not.toContain("Welfare Help Cases");
  });

  it("generates an official PDF Membership Certificate", async () => {
    const pdf = await generateMembershipCertificatePdf({
      societyName: "Buddhist Ambedkarait People's Vidarbha Help Association Society",
      registrationNumber: "REG-TEST-001",
      registeredAddress: "Nagpur, Vidarbha, Maharashtra",
      membershipId: "BAPV-NGP-2026-0001",
      certificateNumber: "CERT-BAPV-2026-123456",
      receiptNumber: "RCPT-202612-12345",
      memberName: "Nilesh Wankhede",
      nationality: "Indian",
      communityCategory: "BUDDHIST",
      district: "Nagpur",
      cycleYear: 1,
      amountInr: 1000,
      upiReferenceUtr: "535011223344",
      validFrom: new Date("2026-12-13"),
      validUntil: new Date("2027-12-13"),
      issuedAt: new Date("2026-12-13"),
      verifiedByName: "CA Milind Wasnik",
    });

    expect(pdf.subarray(0, 5).toString("utf8")).toBe("%PDF-");
    expect(pdf.length).toBeGreaterThan(2000);
  });
});
