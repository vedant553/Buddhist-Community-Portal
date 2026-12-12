import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

export interface CertificateRenderInput {
  societyName: string;
  registrationNumber: string;
  registeredAddress: string;
  membershipId: string;
  certificateNumber: string;
  receiptNumber: string;
  memberName: string;
  nationality: string;
  communityCategory: "BUDDHIST" | "MAHAR";
  district: string;
  cycleYear: number;
  amountInr: number;
  upiReferenceUtr: string;
  validFrom: Date;
  validUntil: Date;
  issuedAt: Date;
  verifiedByName: string;
}

function formatDateDisplay(date: Date): string {
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Generates an official A4 Landscape Membership Certificate & Payment Receipt PDF
 * styled in Civic Navy (#0F294A), Ambedkarite Blue (#1D4ED8), and Dhamma Gold (#C98A1A).
 */
export async function generateMembershipCertificatePdf(
  input: CertificateRenderInput,
): Promise<Buffer> {
  const doc = await PDFDocument.create();
  // A4 Landscape: 841.89 x 595.28 pts
  const page = doc.addPage([841.89, 595.28]);
  const { width, height } = page.getSize();

  const serifBold = await doc.embedFont(StandardFonts.TimesRomanBold);
  const serifRegular = await doc.embedFont(StandardFonts.TimesRoman);
  const serifItalic = await doc.embedFont(StandardFonts.TimesRomanItalic);
  const sansBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const sansRegular = await doc.embedFont(StandardFonts.Helvetica);

  const navy = rgb(15 / 255, 41 / 255, 74 / 255); // #0F294A
  const royalBlue = rgb(29 / 255, 78 / 255, 216 / 255); // #1D4ED8
  const gold = rgb(201 / 255, 138 / 255, 26 / 255); // #C98A1A
  const parchment = rgb(252 / 255, 250 / 255, 245 / 255); // #FCFAF5
  const slate = rgb(71 / 255, 85 / 255, 105 / 255);
  const darkInk = rgb(15 / 255, 23 / 255, 42 / 255);

  // Subtle parchment background
  page.drawRectangle({
    x: 0,
    y: 0,
    width,
    height,
    color: parchment,
  });

  // Outer Civic Navy border & inner Dhamma Gold border
  page.drawRectangle({
    x: 24,
    y: 24,
    width: width - 48,
    height: height - 48,
    borderColor: navy,
    borderWidth: 3,
  });
  page.drawRectangle({
    x: 33,
    y: 33,
    width: width - 66,
    height: height - 66,
    borderColor: gold,
    borderWidth: 1.5,
  });

  // Subtle top Panchsheel micro-ribbon inside frame
  const ribbonColors = [
    rgb(29 / 255, 78 / 255, 216 / 255),
    rgb(234 / 255, 179 / 255, 8 / 255),
    rgb(220 / 255, 38 / 255, 38 / 255),
    rgb(255 / 255, 255 / 255, 255 / 255),
    rgb(234 / 255, 88 / 255, 12 / 255),
  ];
  const segmentWidth = (width - 68) / 5;
  ribbonColors.forEach((color, idx) => {
    page.drawRectangle({
      x: 34 + idx * segmentWidth,
      y: height - 38,
      width: segmentWidth,
      height: 4,
      color,
    });
  });

  // Subtle 24-spoked Ashoka Dharmachakra center watermark
  const cx = width / 2;
  const cy = height / 2 - 12;
  const radius = 115;
  page.drawCircle({
    x: cx,
    y: cy,
    size: radius,
    borderColor: royalBlue,
    borderWidth: 1.5,
    borderOpacity: 0.08,
  });
  page.drawCircle({
    x: cx,
    y: cy,
    size: 22,
    borderColor: royalBlue,
    borderWidth: 1.2,
    borderOpacity: 0.08,
  });
  for (let i = 0; i < 24; i++) {
    const angle = (i * 2 * Math.PI) / 24;
    page.drawLine({
      start: { x: cx + 22 * Math.cos(angle), y: cy + 22 * Math.sin(angle) },
      end: {
        x: cx + radius * Math.cos(angle),
        y: cy + radius * Math.sin(angle),
      },
      color: royalBlue,
      thickness: 1,
      opacity: 0.07,
    });
  }

  const drawCentered = (
    text: string,
    y: number,
    size: number,
    font: typeof serifBold,
    color = darkInk,
  ) => {
    const textWidth = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: (width - textWidth) / 2,
      y,
      size,
      font,
      color,
    });
  };

  // Header
  drawCentered(
    "NAMO BUDDHAYA  •  JAI BHIM",
    height - 74,
    10,
    sansBold,
    gold,
  );
  drawCentered(input.societyName.toUpperCase(), height - 102, 20, serifBold, navy);
  drawCentered(
    `Registration: ${input.registrationNumber}  |  ${input.registeredAddress}`,
    height - 122,
    9.5,
    sansRegular,
    slate,
  );

  // Divider line
  page.drawLine({
    start: { x: 90, y: height - 136 },
    end: { x: width - 90, y: height - 136 },
    color: gold,
    thickness: 1.2,
  });

  // Title
  drawCentered(
    "OFFICIAL CERTIFICATE OF MEMBERSHIP",
    height - 172,
    24,
    serifBold,
    navy,
  );
  drawCentered(
    '"Educate, Agitate, Organise" — Dr. B. R. Ambedkar',
    height - 194,
    11,
    serifItalic,
    slate,
  );

  // Body statement
  drawCentered("This is to certify that", height - 232, 13, serifRegular, slate);
  drawCentered(input.memberName, height - 266, 26, serifBold, royalBlue);

  const cycleLabel =
    input.cycleYear <= 1
      ? "Initial Year (Year 1)"
      : `Renewal (Year ${input.cycleYear})`;
  const categoryLabel =
    input.communityCategory === "BUDDHIST" ? "Buddhist" : "Mahar";

  drawCentered(
    `is a verified and active member of the Society (${input.nationality} • ${categoryLabel}) from ${input.district} District,`,
    height - 298,
    12.5,
    serifRegular,
    darkInk,
  );
  drawCentered(
    `having completed eligibility verification and ${cycleLabel} subscription fee confirmation.`,
    height - 318,
    12.5,
    serifRegular,
    darkInk,
  );

  // Structured details box
  const boxX = 76;
  const boxY = 142;
  const boxW = width - 152;
  const boxH = 112;
  page.drawRectangle({
    x: boxX,
    y: boxY,
    width: boxW,
    height: boxH,
    color: rgb(1, 1, 1),
    borderColor: rgb(203 / 255, 213 / 255, 225 / 255),
    borderWidth: 1,
  });

  const col1X = boxX + 22;
  const col2X = boxX + boxW / 2 + 12;

  const drawField = (x: number, y: number, label: string, value: string) => {
    page.drawText(label.toUpperCase(), {
      x,
      y,
      size: 8.5,
      font: sansBold,
      color: slate,
    });
    page.drawText(value, {
      x,
      y: y - 14,
      size: 11,
      font: sansBold,
      color: darkInk,
    });
  };

  drawField(col1X, boxY + 84, "Membership ID", input.membershipId);
  drawField(col1X, boxY + 46, "Certificate Number", input.certificateNumber);
  drawField(
    col1X,
    boxY + 12,
    "Membership Validity",
    `${formatDateDisplay(input.validFrom)} to ${formatDateDisplay(input.validUntil)}`,
  );

  drawField(
    col2X,
    boxY + 84,
    "Subscription Paid",
    `INR ${input.amountInr.toLocaleString("en-IN")} (${cycleLabel})`,
  );
  drawField(
    col2X,
    boxY + 46,
    "UPI Reference / Receipt",
    `${input.upiReferenceUtr} / ${input.receiptNumber}`,
  );
  drawField(
    col2X,
    boxY + 12,
    "Issued Date",
    formatDateDisplay(input.issuedAt),
  );

  // Footer signature blocks
  page.drawLine({
    start: { x: 84, y: 88 },
    end: { x: 264, y: 88 },
    color: navy,
    thickness: 0.8,
  });
  page.drawText("Office-Bearer / Eligibility Approver", {
    x: 84,
    y: 74,
    size: 9,
    font: sansBold,
    color: slate,
  });

  page.drawLine({
    start: { x: width - 274, y: 88 },
    end: { x: width - 84, y: 88 },
    color: navy,
    thickness: 0.8,
  });
  page.drawText(`Finance Verification: ${input.verifiedByName}`, {
    x: width - 274,
    y: 74,
    size: 9,
    font: sansBold,
    color: slate,
  });

  drawCentered(
    "Digitally issued upon Finance Reviewer UPI confirmation • Valid subject to Society rules & constitution",
    50,
    8.5,
    sansRegular,
    slate,
  );

  const bytes = await doc.save();
  return Buffer.from(bytes);
}
