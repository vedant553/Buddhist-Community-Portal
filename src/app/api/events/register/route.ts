import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const EventRegisterSchema = z.object({
  eventId: z.string().trim().min(1),
  participantName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(10).max(16),
  email: z.string().trim().email().optional().or(z.literal("")),
  district: z.string().trim().min(2).max(80),
  accessibilityNeeds: z.string().trim().max(300).optional().or(z.literal("")),
  commsConsent: z.literal(true),
  photoConsent: z.boolean().default(false),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = EventRegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            "Please enter your name, phone, district, and confirm event communication consent.",
        },
        { status: 400 },
      );
    }

    const event = await prisma.event.findFirst({
      where: { id: parsed.data.eventId, isPublished: true },
    });
    if (!event) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    const regRef = `EVT-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const registration = await prisma.eventRegistration.create({
      data: {
        eventId: event.id,
        registrationRef: regRef,
        participantName: parsed.data.participantName,
        phone: parsed.data.phone,
        email: parsed.data.email || null,
        district: parsed.data.district,
        accessibilityNeeds: parsed.data.accessibilityNeeds || null,
        commsConsent: true,
        photoConsent: parsed.data.photoConsent,
      },
    });

    return NextResponse.json(
      {
        registrationRef: registration.registrationRef,
        eventTitle: event.titleEn,
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Event registration error:", err);
    return NextResponse.json(
      { error: "Unable to complete event registration." },
      { status: 500 },
    );
  }
}
