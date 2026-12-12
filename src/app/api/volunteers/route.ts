import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const VolunteerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(10).max(16),
  email: z.string().trim().email().optional().or(z.literal("")),
  district: z.string().trim().min(2).max(80),
  areasOfInterest: z.string().trim().min(2).max(300),
  skills: z.string().trim().min(2).max(300),
  availability: z.string().trim().min(2).max(150),
  languages: z.string().trim().min(2).max(150),
  safeguardingAgreed: z.literal(true),
  privacyConsent: z.literal(true),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = VolunteerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            "Please complete all required fields and accept safeguarding & privacy consent.",
        },
        { status: 400 },
      );
    }

    const ref = `VOL-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const record = await prisma.volunteerApplication.create({
      data: {
        volunteerRef: ref,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        email: parsed.data.email || null,
        district: parsed.data.district,
        areasOfInterest: parsed.data.areasOfInterest,
        skills: parsed.data.skills,
        availability: parsed.data.availability,
        languages: parsed.data.languages,
        safeguardingAgreed: true,
        privacyConsent: true,
      },
    });

    return NextResponse.json(
      {
        volunteerRef: record.volunteerRef,
        message:
          "Volunteer registration received. Our District Coordinator will contact you after review.",
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Volunteer POST error:", err);
    return NextResponse.json(
      { error: "Unable to submit volunteer application right now." },
      { status: 500 },
    );
  }
}
