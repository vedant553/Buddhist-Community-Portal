import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, getAdminSession } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";

const SettingsUpdateSchema = z.object({
  societyLegalNameEn: z.string().trim().min(4),
  societyLegalNameMr: z.string().trim().min(4),
  registrationNumber: z.string().trim().min(2),
  registrationDatePlace: z.string().trim().min(2),
  charityTrustNumber: z.string().trim().min(2),
  registeredAddressEn: z.string().trim().min(4),
  registeredAddressMr: z.string().trim().min(4),
  officialEmail: z.string().trim().email(),
  officialPhone: z.string().trim().min(5),
  grievanceEmail: z.string().trim().email(),
  societyUpiId: z.string().trim().min(4),
  societyUpiName: z.string().trim().min(2),
  donationsEnabled: z.boolean(),
  tax80gNotice: z.string().trim().min(4),
});

export async function PATCH(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      throw new AuthError("Authentication required", 401);
    }
    if (
      !hasPermission(session.role, "MANAGE_SETTINGS") &&
      !hasPermission(session.role, "APPROVE_TRANSPARENCY")
    ) {
      throw new AuthError("Forbidden", 403);
    }

    const body = await request.json();
    const parsed = SettingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check all Society Settings fields." },
        { status: 400 },
      );
    }

    const updated = await prisma.siteSettings.update({
      where: { id: "singleton" },
      data: {
        ...parsed.data,
        lastUpdatedAt: new Date(),
        updatedBy: session.fullName,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorRole: session.role,
        action: "UPDATE_SITE_SETTINGS",
        entityType: "SiteSettings",
        entityId: "singleton",
        summary: `Updated Society registration/UPI configuration (${updated.registrationNumber})`,
      },
    });

    return NextResponse.json({ settings: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("Settings PATCH error:", err);
    return NextResponse.json(
      { error: "Unable to save settings." },
      { status: 500 },
    );
  }
}
