import {
  ALLOWED_CASTE_CERT_MIMES,
  DISTRICT_CODES,
  INITIAL_MEMBERSHIP_FEE_INR,
  MAX_CASTE_CERT_BYTES,
  RENEWAL_MEMBERSHIP_FEE_INR,
} from "./constants";

export type EligibleCommunityCategory = "BUDDHIST" | "MAHAR";

export interface EligibilityInput {
  nationality: string;
  communityCategory: string;
  selfDeclarationAccepted: boolean;
  privacyConsentAccepted: boolean;
  codeOfConductAccepted: boolean;
}

export interface EligibilityValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateMembershipEligibility(
  input: EligibilityInput,
): EligibilityValidationResult {
  const errors: string[] = [];

  if (input.nationality.trim().toLowerCase() !== "indian") {
    errors.push(
      "Membership is restricted exclusively to Indian citizens as per Society rules.",
    );
  }

  const normalizedCategory = input.communityCategory.trim().toUpperCase();
  if (normalizedCategory !== "BUDDHIST" && normalizedCategory !== "MAHAR") {
    errors.push(
      "Applicant category must be Buddhist or Mahar as per Society eligibility criteria.",
    );
  }

  if (!input.selfDeclarationAccepted) {
    errors.push("Self-declaration of eligibility is required.");
  }
  if (!input.privacyConsentAccepted) {
    errors.push("Privacy notice consent is required under DPDP guidelines.");
  }
  if (!input.codeOfConductAccepted) {
    errors.push("Acceptance of the Society Code of Conduct is required.");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateCasteCertificateFile(file: {
  size: number;
  type: string;
}): { valid: boolean; error?: string } {
  if (file.size <= 0) {
    return { valid: false, error: "Caste certificate file cannot be empty." };
  }
  if (file.size > MAX_CASTE_CERT_BYTES) {
    return {
      valid: false,
      error: "Caste certificate must be 5 MB or smaller.",
    };
  }
  if (
    !ALLOWED_CASTE_CERT_MIMES.includes(
      file.type as (typeof ALLOWED_CASTE_CERT_MIMES)[number],
    )
  ) {
    return {
      valid: false,
      error: "Caste certificate must be a PDF, JPG, or PNG file.",
    };
  }
  return { valid: true };
}

export interface FeeCalculationResult {
  amountInr: typeof INITIAL_MEMBERSHIP_FEE_INR | typeof RENEWAL_MEMBERSHIP_FEE_INR;
  cycleType: "INITIAL_YEAR_1" | "RENEWAL_YEAR_2_PLUS";
  targetCycleYear: number;
}

/**
 * Year 1 (new membership) is strictly ₹1,000.
 * Year 2 onwards—including any lapsed returning member who previously held Year 1—is always ₹600.
 */
export function calculateMembershipFee(params: {
  hasCompletedYear1: boolean;
  currentCycleYear: number;
}): FeeCalculationResult {
  if (!params.hasCompletedYear1 && params.currentCycleYear === 0) {
    return {
      amountInr: INITIAL_MEMBERSHIP_FEE_INR,
      cycleType: "INITIAL_YEAR_1",
      targetCycleYear: 1,
    };
  }

  return {
    amountInr: RENEWAL_MEMBERSHIP_FEE_INR,
    cycleType: "RENEWAL_YEAR_2_PLUS",
    targetCycleYear: Math.max(2, params.currentCycleYear + 1),
  };
}

export function computeRenewalValidity(
  existingValidUntil: Date | null,
  verifiedAt: Date = new Date(),
): { validFrom: Date; validUntil: Date } {
  const baseDate =
    existingValidUntil && existingValidUntil.getTime() > verifiedAt.getTime()
      ? new Date(existingValidUntil)
      : new Date(verifiedAt);

  const validUntil = new Date(baseDate);
  validUntil.setFullYear(validUntil.getFullYear() + 1);

  return {
    validFrom: new Date(verifiedAt),
    validUntil,
  };
}

export function normalizeUpiReference(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, "");
}

export function isValidUpiReference(raw: string): boolean {
  const normalized = normalizeUpiReference(raw);
  return /^[A-Z0-9]{8,30}$/.test(normalized);
}

export function generateApplicationRef(date: Date = new Date()): string {
  const year = date.getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `APP-${year}-${rand}`;
}

export function formatMembershipId(
  district: string,
  year: number,
  sequenceNumber: number,
): string {
  const code = DISTRICT_CODES[district] ?? "VDB";
  const padded = String(sequenceNumber).padStart(4, "0");
  return `BAPV-${code}-${year}-${padded}`;
}

export function generateReceiptNumber(date: Date = new Date()): string {
  const yyyymm = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}`;
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `RCPT-${yyyymm}-${rand}`;
}

export function generateCertificateNumber(date: Date = new Date()): string {
  const year = date.getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `CERT-BAPV-${year}-${rand}`;
}
