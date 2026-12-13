import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdminSession } from "@/lib/auth";
import { readPrivateFile } from "@/lib/storage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireAdminSession("VIEW_CASTE_CERTIFICATE");
    const { id } = await context.params;

    const member = await prisma.member.findUnique({ where: { id } });
    if (!member) {
      return NextResponse.json({ error: "Member not found." }, { status: 404 });
    }

    const fileBuffer = member.casteCertData
      ? Buffer.from(member.casteCertData)
      : await readPrivateFile(member.casteCertStorageKey);

    await prisma.auditLog.create({
      data: {
        actorId: session.userId,
        actorRole: session.role,
        action: "VIEW_CASTE_CERTIFICATE",
        entityType: "Member",
        entityId: member.id,
        summary: `Viewed private Caste Certificate for ${member.applicationRef}`,
      },
    });

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type": member.casteCertMimeType || "application/octet-stream",
        "Content-Disposition": `inline; filename="${member.casteCertOriginalName}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error("Caste cert preview error:", err);
    return NextResponse.json(
      { error: "Unable to load private caste certificate." },
      { status: 500 },
    );
  }
}
