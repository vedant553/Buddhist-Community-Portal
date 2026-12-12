import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdminSession } from "@/lib/auth";

const CreateAnnouncementSchema = z.object({
  kind: z.literal("ANNOUNCEMENT"),
  titleEn: z.string().trim().min(4),
  titleMr: z.string().trim().min(4),
  summaryEn: z.string().trim().min(8),
  summaryMr: z.string().trim().min(8),
  category: z.string().trim().min(2),
  isUrgent: z.boolean().default(false),
  sourceLabel: z.string().trim().optional(),
});

const ArchiveAnnouncementSchema = z.object({
  kind: z.literal("ARCHIVE_ANNOUNCEMENT"),
  id: z.string().trim().min(1),
  isArchived: z.boolean(),
});

export async function POST(request: Request) {
  try {
    const session = await requireAdminSession("MANAGE_CONTENT");
    const body = await request.json();

    if (body?.kind === "ARCHIVE_ANNOUNCEMENT") {
      const parsed = ArchiveAnnouncementSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid request" }, { status: 400 });
      }
      const updated = await prisma.announcement.update({
        where: { id: parsed.data.id },
        data: { isArchived: parsed.data.isArchived },
      });
      await prisma.auditLog.create({
        data: {
          actorId: session.userId,
          actorRole: session.role,
          action: "ARCHIVE_ANNOUNCEMENT",
          entityType: "Announcement",
          entityId: updated.id,
          summary: `${updated.isArchived ? "Archived" : "Restored"} notice: ${updated.titleEn}`,
        },
      });
      return NextResponse.json({ announcement: updated });
    }

    const parsed = CreateAnnouncementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Bilingual English & Marathi title and summary are required." },
        { status: 400 },
      );
    }

    const created = await prisma.announcement.create({
      data: {
        titleEn: parsed.data.titleEn,
        titleMr: parsed.data.titleMr,
        summaryEn: parsed.data.summaryEn,
        summaryMr: parsed.data.summaryMr,
        category: parsed.data.category,
        isUrgent: parsed.data.isUrgent,
        sourceLabel: parsed.data.sourceLabel || session.fullName,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorRole: session.role,
        action: "PUBLISH_ANNOUNCEMENT",
        entityType: "Announcement",
        entityId: created.id,
        summary: `Published notice: ${created.titleEn}`,
      },
    });

    return NextResponse.json({ announcement: created }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: "Unable to publish content." },
      { status: 500 },
    );
  }
}
