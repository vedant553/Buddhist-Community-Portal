import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  generateApplicationRef,
  validateCasteCertificateFile,
  validateMembershipEligibility,
} from "@/lib/membership";
import { savePrivateCasteCertificate } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const fullName = String(formData.get("fullName") ?? "").trim();
    const nationality = String(formData.get("nationality") ?? "").trim();
    const communityCategory = String(
      formData.get("communityCategory") ?? "",
    ).trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const district = String(formData.get("district") ?? "").trim();
    const taluka = String(formData.get("taluka") ?? "").trim();
    const address = String(formData.get("address") ?? "").trim();
    const occupation = String(formData.get("occupation") ?? "").trim();

    const selfDeclarationAccepted =
      formData.get("selfDeclarationAccepted") === "true";
    const privacyConsentAccepted =
      formData.get("privacyConsentAccepted") === "true";
    const codeOfConductAccepted =
      formData.get("codeOfConductAccepted") === "true";

    if (
      fullName.length < 2 ||
      phone.length < 10 ||
      district.length < 2 ||
      address.length < 5
    ) {
      return NextResponse.json(
        {
          error:
            "Please provide full name, valid 10-digit phone number, district, and residential address.",
        },
        { status: 400 },
      );
    }

    const eligibility = validateMembershipEligibility({
      nationality,
      communityCategory,
      selfDeclarationAccepted,
      privacyConsentAccepted,
      codeOfConductAccepted,
    });

    if (!eligibility.valid) {
      return NextResponse.json(
        { error: eligibility.errors.join(" ") },
        { status: 400 },
      );
    }

    const file = formData.get("casteCertificate");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Caste Certificate document upload (PDF, JPG, or PNG) is required." },
        { status: 400 },
      );
    }

    const fileCheck = validateCasteCertificateFile({
      size: file.size,
      type: file.type,
    });
    if (!fileCheck.valid) {
      return NextResponse.json({ error: fileCheck.error }, { status: 400 });
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const storageKey = await savePrivateCasteCertificate(
      fileBuffer,
      file.type,
    );

    const applicationRef = generateApplicationRef();

    const member = await prisma.member.create({
      data: {
        applicationRef,
        fullName,
        nationality: "Indian",
        communityCategory: communityCategory.toUpperCase() as
          | "BUDDHIST"
          | "MAHAR",
        phone,
        email: email || null,
        district,
        taluka: taluka || null,
        address,
        occupation: occupation || null,
        selfDeclarationAccepted: true,
        privacyConsentAccepted: true,
        codeOfConductAccepted: true,
        casteCertStorageKey: storageKey,
        casteCertOriginalName: file.name.slice(0, 120),
        casteCertMimeType: file.type,
        casteCertSizeBytes: file.size,
        casteCertData: fileBuffer,
        status: "PENDING_ELIGIBILITY",
        currentCycleYear: 0,
      },
    });

    return NextResponse.json(
      {
        applicationRef: member.applicationRef,
        status: member.status,
        message:
          "Application submitted. An authorised Office-bearer will review your eligibility and Caste Certificate before opening UPI payment (₹1,000 Year 1).",
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Membership apply error:", err);
    return NextResponse.json(
      { error: "Unable to process membership application." },
      { status: 500 },
    );
  }
}
