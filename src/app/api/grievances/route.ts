import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const GrievanceSchema = z.object({
  ticketType: z.enum(["ENQUIRY", "GRIEVANCE", "CORRECTION"]),
  senderName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(10).max(16),
  email: z.string().trim().email().optional().or(z.literal("")),
  district: z.string().trim().max(80).optional().or(z.literal("")),
  category: z.string().trim().min(2).max(100),
  subject: z.string().trim().min(4).max(160),
  message: z.string().trim().min(10).max(2000),
  privacyConsent: z.literal(true),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = GrievanceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            "Please fill in all required fields and confirm privacy consent.",
        },
        { status: 400 },
      );
    }

    const ticketRef = `GRV-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const ticket = await prisma.grievanceTicket.create({
      data: {
        ticketRef,
        ticketType: parsed.data.ticketType,
        senderName: parsed.data.senderName,
        phone: parsed.data.phone,
        email: parsed.data.email || null,
        district: parsed.data.district || null,
        category: parsed.data.category,
        subject: parsed.data.subject,
        message: parsed.data.message,
        privacyConsent: true,
      },
    });

    return NextResponse.json(
      {
        ticketRef: ticket.ticketRef,
        message:
          "Your submission has been logged with a formal reference number for review.",
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Grievance POST error:", err);
    return NextResponse.json(
      { error: "Unable to submit request right now." },
      { status: 500 },
    );
  }
}
