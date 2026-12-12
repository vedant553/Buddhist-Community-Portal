import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const HelpRequestSchema = z.object({
  applicantName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(10).max(16),
  email: z.string().trim().email().optional().or(z.literal("")),
  district: z.string().trim().min(2).max(80),
  supportCategory: z.string().trim().min(2).max(120),
  essentialSummary: z.string().trim().min(10).max(1000),
  privacyConsent: z.literal(true),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = HelpRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            "Please complete all required fields, provide a short summary, and accept privacy consent.",
        },
        { status: 400 },
      );
    }

    const caseRef = `HELP-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const record = await prisma.helpRequest.create({
      data: {
        caseRef,
        applicantName: parsed.data.applicantName,
        phone: parsed.data.phone,
        email: parsed.data.email || null,
        district: parsed.data.district,
        supportCategory: parsed.data.supportCategory,
        essentialSummary: parsed.data.essentialSummary,
        privacyConsent: true,
      },
    });

    return NextResponse.json(
      {
        caseRef: record.caseRef,
        message:
          "Confidential help request received. A designated Welfare Caseworker will review your request within 3–5 working days.",
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("HelpRequest POST error:", err);
    return NextResponse.json(
      { error: "Unable to record help request right now." },
      { status: 500 },
    );
  }
}
