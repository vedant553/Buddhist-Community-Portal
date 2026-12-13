import fs from "node:fs/promises";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function ensureSampleCasteCert(): Promise<{
  key: string;
  bytes: Uint8Array<ArrayBuffer>;
}> {
  const key = "caste-certificates/seed/sample-caste-certificate.pdf";

  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 420]);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const regular = await doc.embedFont(StandardFonts.Helvetica);

  page.drawText("SAMPLE CASTE CERTIFICATE (SEED PLACEHOLDER)", {
    x: 50,
    y: 350,
    size: 16,
    font,
  });
  page.drawText(
    "This file is a safe demonstration document stored in private non-public storage.",
    { x: 50, y: 315, size: 11, font: regular },
  );
  page.drawText(
    "Only authorised Approvers and Super Administrators can view this document.",
    { x: 50, y: 295, size: 11, font: regular },
  );

  const rawBytes = await doc.save();
  const bytes = new Uint8Array(rawBytes.length);
  bytes.set(rawBytes);

  try {
    const privateRoot = path.resolve(
      process.cwd(),
      process.env.PRIVATE_STORAGE_DIR || "./storage/private",
    );
    const fullPath = path.join(privateRoot, key);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, bytes);
  } catch {
    // Ignore filesystem write errors in read-only serverless environments
  }

  return { key, bytes };
}

async function main() {
  const defaultPasswordHash = await bcrypt.hash("BapAdmin@2026!", 12);
  const sampleCert = await ensureSampleCasteCert();
  const sampleCertKey = sampleCert.key;

  // 1. SiteSettings (CMS-configurable legal placeholders)
  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      societyLegalNameEn:
        "Buddhist Ambedkarait People's Vidarbha Help Association Society",
      societyLegalNameMr:
        "बौद्ध आंबेडकरवादी पीपल्स विदर्भ हेल्प असोसिएशन सोसायटी",
      shortName: "BAP Vidarbha Help Association Society",
      registrationNumber:
        "[Pending Official Verification — Update in Admin Settings]",
      registrationDatePlace: "Vidarbha Region, Maharashtra",
      charityTrustNumber:
        "[Update Maharashtra Public Trust / Charity Commissioner Reg. No.]",
      registeredAddressEn:
        "Deekshabhoomi Road Area, Nagpur, Vidarbha, Maharashtra (Update Official Registered Address)",
      registeredAddressMr:
        "दीक्षाभूमी रोड परिसर, नागपूर, विदर्भ, महाराष्ट्र (अधिकृत पत्ता अद्यतनित करा)",
      officialEmail: "contact@bapvidarbha.org",
      officialPhone: "+91-712-000-0000 (Update Official Helpline)",
      grievanceEmail: "grievance@bapvidarbha.org",
      societyUpiId: process.env.DEFAULT_SOCIETY_UPI_ID || "bapvidarbha@upi",
      societyUpiName:
        process.env.DEFAULT_SOCIETY_UPI_NAME ||
        "BAP Vidarbha Help Association Society",
      donationsEnabled: false, // Deferred to Phase 3 until 12AB/80G/bank verification
      tax80gNotice:
        "Online public donations are currently deferred pending confirmation of Society bank, 12AB/80G, and accounting workflows.",
      updatedBy: "System Seed",
    },
  });

  // 2. Seed all 7 Admin Roles from Blueprint §9 + §5
  const adminUsers = [
    {
      email: "superadmin@bapvidarbha.org",
      fullName: "Dr. Siddharth Meshram",
      role: "SUPER_ADMIN" as const,
    },
    {
      email: "approver@bapvidarbha.org",
      fullName: "Adv. Pradnya Gaikwad",
      role: "APPROVER" as const,
    },
    {
      email: "finance@bapvidarbha.org",
      fullName: "CA Milind Wasnik",
      role: "FINANCE_REVIEWER" as const,
    },
    {
      email: "coordinator@bapvidarbha.org",
      fullName: "Sunita Kamble",
      role: "WEBSITE_COORDINATOR" as const,
    },
    {
      email: "editor@bapvidarbha.org",
      fullName: "Rohan Moon",
      role: "CONTENT_EDITOR" as const,
    },
    {
      email: "programme@bapvidarbha.org",
      fullName: "Ashok Somkuwar",
      role: "PROGRAMME_COORDINATOR" as const,
    },
    {
      email: "caseworker@bapvidarbha.org",
      fullName: "Meena Bansod",
      role: "WELFARE_CASEWORKER" as const,
    },
  ];

  const userMap: Record<string, string> = {};
  for (const user of adminUsers) {
    const saved = await prisma.adminUser.upsert({
      where: { email: user.email },
      update: { fullName: user.fullName, role: user.role },
      create: {
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        passwordHash: defaultPasswordHash,
        mfaEnabled: false,
      },
    });
    userMap[user.role] = saved.id;
  }

  // 3. Programmes (6 Mission Pillars from Blueprint §1 & §3)
  const programmes = [
    {
      slug: "education-scholarships-mentoring",
      pillarCode: "EDUCATION",
      titleEn: "Education, Scholarships & Competitive Exam Guidance",
      titleMr: "शिक्षण, शिष्यवृत्ती आणि स्पर्धा परीक्षा मार्गदर्शन",
      objectiveEn:
        "Connect Buddhist and marginalized students in Vidarbha with verified scholarships, hostel guidance, digital literacy, and academic mentoring.",
      objectiveMr:
        "विदर्भातील विद्यार्थ्यांना प्रमाणित शिष्यवृत्ती, वसतिगृह माहिती, डिजिटल साक्षरता आणि शैक्षणिक मार्गदर्शनाशी जोडणे.",
      targetGroupEn: "School, college, and competitive-exam students in Vidarbha",
      targetGroupMr: "विदर्भातील शालेय, महाविद्यालयीन व स्पर्धा परीक्षा विद्यार्थी",
      districtsCovered: "All 11 Vidarbha Districts",
      eligibilityEn:
        "Students residing in or hailing from Vidarbha seeking verified academic guidance.",
      eligibilityMr: "विदर्भातील किंवा विदर्भ मूळ असलेले सर्व विद्यार्थी.",
      howToApplyEn:
        "Review active notices on the Education & Careers page or submit an education guidance request via Get Help.",
      howToApplyMr:
        "शिक्षण व करिअर पृष्ठावरील सूचना पहा किंवा 'मदत मिळवा' द्वारे मार्गदर्शन विनंती नोंदवा.",
      requiredDocsEn: "Student ID, previous marksheet, and income/scholarship reference (only where applicable).",
      requiredDocsMr: "विद्यार्थी ओळखपत्र, मागील गुणपत्रक व आवश्यक तेथे उत्पन्नाचा संदर्भ.",
      budgetLimitNoteEn:
        "Guidance and referrals are free; any financial aid is strictly subject to Society budget approval and verification—no guaranteed scholarship award.",
      budgetLimitNoteMr:
        "मार्गदर्शन मोफत आहे; कोणतीही आर्थिक मदत सोसायटीच्या अर्थसंकल्प व पडताळणीवर अवलंबून असेल.",
      responsibleOffice: "Education & Youth Desk, Nagpur",
      officialContact: "education@bapvidarbha.org",
      outcomesSummaryEn:
        "Initial baseline framework launched for 11 districts; verified outcome metrics published quarterly.",
      outcomesSummaryMr:
        "११ जिल्ह्यांसाठी पायाभूत आराखडा सुरू; तिमाहीनिहाय प्रमाणित अहवाल प्रसिद्ध केले जातील.",
      reportingPeriod: "FY 2026-27 (Setup Phase)",
    },
    {
      slug: "employment-livelihood-skills",
      pillarCode: "EMPLOYMENT",
      titleEn: "Employment, Skill Development & Livelihood Cell",
      titleMr: "रोजगार, कौशल्य विकास आणि उपजीविका मार्गदर्शन",
      objectiveEn:
        "Share verified job and apprenticeship notifications, career counselling, and self-employment awareness.",
      objectiveMr:
        "प्रमाणित नोकरी व शिकाऊ संधी, करिअर समुपदेशन आणि स्वयंरोजगार मार्गदर्शन उपलब्ध करून देणे.",
      targetGroupEn: "Youth, graduates, ITI/diploma holders, and job seekers",
      targetGroupMr: "युवक, पदवीधर, आयटीआय/डिप्लोमाधारक व नोकरी शोधणारे",
      districtsCovered: "Nagpur, Amravati, Akola, Chandrapur & surrounding districts",
      eligibilityEn: "Open to job seekers verifying deadlines directly from official sources.",
      eligibilityMr: "अधिकृत स्रोतावरून मुदत तपासून अर्ज करणाऱ्या सर्व उमेदवारांसाठी.",
      howToApplyEn:
        "Use direct employer/official links on the Education & Careers portal before the stated deadline.",
      howToApplyMr:
        "शिक्षण व करिअर पोर्टलवरील अधिकृत नियोक्ता लिंकद्वारे अंतिम तारखेपूर्वी अर्ज करा.",
      requiredDocsEn: "Resume, educational certificates, and skill credentials as specified by the employer.",
      requiredDocsMr: "बायोडाटा, शैक्षणिक प्रमाणपत्रे व कौशल्य दस्तऐवज.",
      budgetLimitNoteEn:
        "The Society verifies public listings on a best-effort basis and does not guarantee employment or placement.",
      budgetLimitNoteMr:
        "सोसायटी केवळ प्रमाणित जाहिरातींची माहिती देते; नोकरीची कोणतीही हमी दिली जात नाही.",
      responsibleOffice: "Livelihood & Careers Coordinator",
      officialContact: "careers@bapvidarbha.org",
      outcomesSummaryEn:
        "Source-verified opportunity registry established with mandatory last-verified timestamps.",
      outcomesSummaryMr:
        "अंतिम पडताळणी तारखेसह प्रमाणित रोजगार संधी सूची सुरू करण्यात आली आहे.",
      reportingPeriod: "FY 2026-27 (Setup Phase)",
    },
    {
      slug: "community-welfare-referrals",
      pillarCode: "WELFARE",
      titleEn: "Community Welfare & Family Support Referrals",
      titleMr: "समुदाय कल्याण आणि कौटुंबिक मदत मार्गदर्शन",
      objectiveEn:
        "Provide confidential referral pathways, health-awareness camps, and verified government scheme navigation for vulnerable families.",
      objectiveMr:
        "गरजू कुटुंबांना गोपनीय मदत मार्गदर्शन, आरोग्य जनजागृती शिबिरे आणि शासकीय योजनांची माहिती देणे.",
      targetGroupEn: "Economically vulnerable families, elders, and individuals in distress",
      targetGroupMr: "गरजू कुटुंबे, ज्येष्ठ नागरिक आणि संकटग्रस्त व्यक्ती",
      districtsCovered: "All 11 Vidarbha Districts",
      eligibilityEn:
        "Subject to verified household need, district volunteer check, and available Society/partner resources.",
      eligibilityMr: "गृह चौकशी, जिल्हा समन्वयक पडताळणी आणि उपलब्ध संसाधनांवर आधारित.",
      howToApplyEn:
        "Submit a private request via Get Help; a designated Welfare Caseworker will contact you within 3–5 working days.",
      howToApplyMr:
        "'मदत मिळवा' वर गोपनीय अर्ज सादर करा; नियुक्त केसवर्कर ३-५ कामकाजाच्या दिवसांत संपर्क करतील.",
      requiredDocsEn: "Minimal identity/need proof requested privately only when strictly necessary for a lawful referral.",
      requiredDocsMr: "केवळ कायदेशीर व आवश्यक गरजेनुसारच किमान कागदपत्रे खाजगीरित्या मागवली जातील.",
      budgetLimitNoteEn:
        "Emergency medical/life-threatening crises must call national emergency numbers (112 / 108) immediately. Society referrals are subject to budget limits.",
      budgetLimitNoteMr:
        "तात्काळ वैद्यकीय आणीबाणीसाठी ११२ / १०८ वर संपर्क साधावा. सोसायटीची मदत मर्यादित निधीच्या अधीन आहे.",
      responsibleOffice: "Confidential Welfare Case Desk",
      officialContact: "welfare@bapvidarbha.org",
      outcomesSummaryEn:
        "DPDP-compliant isolated case workflow established; only anonymised aggregate metrics are published.",
      outcomesSummaryMr:
        "DPDP कायद्यानुसार सुरक्षित केस प्रणाली कार्यान्वित; केवळ अनामिक एकत्रित आकडेवारी प्रसिद्ध केली जाते.",
      reportingPeriod: "FY 2026-27 (Setup Phase)",
    },
    {
      slug: "women-youth-empowerment",
      pillarCode: "WOMEN_YOUTH",
      titleEn: "Women & Youth Empowerment Programmes",
      titleMr: "महिला आणि युवक सक्षमीकरण उपक्रम",
      objectiveEn:
        "Advance leadership, financial literacy, legal rights awareness, mentoring, and safety initiatives inspired by Savitribai Phule and Dr. B. R. Ambedkar.",
      objectiveMr:
        "सावित्रीबाई फुले आणि डॉ. बाबासाहेब आंबेडकर यांच्या विचारांनुसार नेतृत्व, आर्थिक साक्षरता, कायदेशीर हक्क आणि सुरक्षितता उपक्रम राबवणे.",
      targetGroupEn: "Women, adolescent girls, and young adults across Vidarbha",
      targetGroupMr: "विदर्भातील महिला, युवती आणि तरुण",
      districtsCovered: "All 11 Vidarbha Districts",
      eligibilityEn: "Open to community women and youth via local chapter workshops.",
      eligibilityMr: "स्थानिक जिल्हा शाखांमार्फत सर्व महिला व युवकांसाठी खुले.",
      howToApplyEn: "Register for upcoming workshops under Programmes & Events.",
      howToApplyMr: "'कार्यक्रम' विभागात आगामी कार्यशाळांसाठी नोंदणी करा.",
      requiredDocsEn: "Basic event registration details only.",
      requiredDocsMr: "केवळ प्राथमिक कार्यक्रम नोंदणी माहिती.",
      budgetLimitNoteEn: "Workshops are free; participant capacity is limited per venue.",
      budgetLimitNoteMr: "कार्यशाळा मोफत आहेत; जागेच्या क्षमतेनुसार प्रवेश दिला जाईल.",
      responsibleOffice: "Women & Youth Empowerment Wing",
      officialContact: "youth@bapvidarbha.org",
      outcomesSummaryEn: "District coordinator network onboarding across Nagpur & Amravati divisions.",
      outcomesSummaryMr: "नागपूर व अमरावती विभागात जिल्हा समन्वयक जाळे उभारणी सुरू.",
      reportingPeriod: "FY 2026-27 (Setup Phase)",
    },
    {
      slug: "social-awareness-constitutional-values",
      pillarCode: "AWARENESS",
      titleEn: "Constitutional Values & Social Awareness",
      titleMr: "संवैधानिक मूल्ये आणि सामाजिक जनजागृती",
      objectiveEn:
        "Promote liberty, equality, fraternity, scientific temper, and Dr. Babasaheb Ambedkar's teachings alongside Buddha's Pragya, Sheel, and Karuna.",
      objectiveMr:
        "स्वातंत्र्य, समता, बंधुता, वैज्ञानिक दृष्टिकोन आणि बुद्ध-आंबेडकर विचारांचा प्रसार करणे.",
      targetGroupEn: "General public, students, Buddha Vihara study circles, and educators",
      targetGroupMr: "सर्वसामान्य नागरिक, विद्यार्थी, बुद्ध विहार अभ्यास मंडळे व शिक्षक",
      districtsCovered: "Vidarbha & Diaspora",
      eligibilityEn: "Open public seminars and study resources.",
      eligibilityMr: "सर्वांसाठी खुली व्याख्याने व अभ्यास साहित्य.",
      howToApplyEn: "Download study booklets from Resources or attend public seminars.",
      howToApplyMr: "'संसाधने' विभागातून अभ्यास पुस्तिका डाउनलोड करा किंवा कार्यक्रमांना उपस्थित रहा.",
      requiredDocsEn: "None required.",
      requiredDocsMr: "कोणत्याही कागदपत्रांची आवश्यकता नाही.",
      budgetLimitNoteEn: "Educational and awareness activities strictly align with Society constitutional objects.",
      budgetLimitNoteMr: "सर्व उपक्रम सोसायटीच्या नोंदणीकृत उद्दिष्टांनुसार राबविले जातात.",
      responsibleOffice: "Study Circle & Awareness Committee",
      officialContact: "contact@bapvidarbha.org",
      outcomesSummaryEn: "Bilingual resource library initialized for constitutional & Dhamma literacy.",
      outcomesSummaryMr: "संविधान व धम्म साक्षरतेसाठी द्विभाषिक संसाधन केंद्र सुरू.",
      reportingPeriod: "FY 2026-27 (Setup Phase)",
    },
    {
      slug: "community-connection-district-chapters",
      pillarCode: "COMMUNITY",
      titleEn: "District Chapters & Diaspora Connection",
      titleMr: "जिल्हा शाखा आणि विदर्भ समाज जोडणी",
      objectiveEn:
        "Coordinate verified volunteers, official membership records, and local chapters across all 11 Vidarbha districts and diaspora hubs.",
      objectiveMr:
        "विदर्भातील ११ जिल्ह्यांतील स्वयंसेवक, अधिकृत सदस्यत्व आणि स्थानिक शाखांचे समन्वय साधणे.",
      targetGroupEn: "Community members in Vidarbha and Vidarbha diaspora",
      targetGroupMr: "विदर्भातील आणि विदर्भाबाहेरील समाज बांधव",
      districtsCovered: "All 11 Vidarbha Districts + Diaspora",
      eligibilityEn: "Membership open to Indian citizens from the Buddhist or Mahar community.",
      eligibilityMr: "भारतीय नागरिक आणि बौद्ध किंवा महार समुदायातील व्यक्तींसाठी सदस्यत्व खुले.",
      howToApplyEn: "Apply online on Join Us or register as a volunteer.",
      howToApplyMr: "'सदस्य व्हा' किंवा 'स्वयंसेवक' पृष्ठावर ऑनलाइन अर्ज करा.",
      requiredDocsEn: "Caste Certificate + self-declaration for Membership.",
      requiredDocsMr: "सदस्यत्वासाठी जात प्रमाणपत्र व स्वयं-घोषणापत्र.",
      budgetLimitNoteEn: "Membership is confirmed only after office-bearer eligibility verification and UPI confirmation.",
      budgetLimitNoteMr: "अधिकृत पडताळणी व यूपीआय शुल्क पुष्टीनंतरच सदस्यत्व मंजूर केले जाते.",
      responsibleOffice: "Membership & District Coordination Desk",
      officialContact: "membership@bapvidarbha.org",
      outcomesSummaryEn: "Two-step verified membership and Excel reporting portal live.",
      outcomesSummaryMr: "दोन-टप्प्यांची पडताळणी व एक्सेल अहवाल प्रणाली कार्यान्वित.",
      reportingPeriod: "FY 2026-27 (Setup Phase)",
    },
  ];

  for (const prog of programmes) {
    await prisma.programme.upsert({
      where: { slug: prog.slug },
      update: prog,
      create: prog,
    });
  }

  // 4. Announcements
  const existingAnnouncements = await prisma.announcement.count();
  if (existingAnnouncements === 0) {
    await prisma.announcement.createMany({
      data: [
        {
          titleEn:
            "Membership Intake Open — Year 1 (₹1,000) & Renewal (₹600)",
          titleMr:
            "सदस्यत्व नोंदणी सुरू — प्रथम वर्ष (₹१,०००) व नूतनीकरण (₹६००)",
          summaryEn:
            "Eligible Indian citizens from the Buddhist or Mahar community can now apply online with Caste Certificate verification and post-approval UPI payment.",
          summaryMr:
            "भारतीय नागरिक असलेले बौद्ध किंवा महार समुदायाचे नागरिक जात प्रमाणपत्र पडताळणी व मंजुरीनंतर यूपीआय शुल्कासह सदस्यत्वासाठी अर्ज करू शकतात.",
          category: "Membership",
          isUrgent: true,
          sourceLabel: "Executive Committee Notice",
        },
        {
          titleEn:
            "District Volunteer Coordinators Invited Across All 11 Vidarbha Districts",
          titleMr:
            "विदर्भातील ११ जिल्ह्यांमध्ये स्वयंसेवक समन्वयकांची नोंदणी सुरू",
          summaryEn:
            "Educators, career mentors, and social workers are invited to register for district education and welfare support desks.",
          summaryMr:
            "शिक्षक, करिअर मार्गदर्शक आणि सामाजिक कार्यकर्त्यांनी जिल्हा स्तरावरील शैक्षणिक व कल्याणकारी उपक्रमांसाठी नोंदणी करावी.",
          category: "Volunteering",
          isUrgent: false,
          sourceLabel: "Programme Desk",
        },
        {
          titleEn:
            "Scholarship & Competitive Exam Awareness Desk — FY 2026-27",
          titleMr:
            "शिष्यवृत्ती व स्पर्धा परीक्षा मार्गदर्शन कक्ष — २०२६-२७",
          summaryEn:
            "Students preparing for MPSC, UPSC, NEET, JEE, and Maharashtra post-matric scholarships can consult verified source links in Education & Careers.",
          summaryMr:
            "MPSC, UPSC, NEET, JEE आणि मॅट्रिकोत्तर शिष्यवृत्तीसाठी प्रमाणित माहिती 'शिक्षण व करिअर' विभागात उपलब्ध आहे.",
          category: "Education",
          isUrgent: false,
          sourceLabel: "Education Cell",
        },
      ],
    });
  }

  // 5. Verified Opportunities (Education & Careers)
  const existingOpp = await prisma.opportunity.count();
  if (existingOpp === 0) {
    await prisma.opportunity.createMany({
      data: [
        {
          type: "SCHOLARSHIP",
          titleEn: "Government of India Post-Matric Scholarship (MahaDBT Portal)",
          titleMr: "भारत सरकार मॅट्रिकोत्तर शिष्यवृत्ती (महाडीबीटी पोर्टल)",
          providerName: "Social Justice & Special Assistance Dept., Govt. of Maharashtra",
          location: "Maharashtra (All Vidarbha Districts)",
          qualification: "Class 11 onwards, Degree, Diploma, Professional courses",
          summaryEn:
            "Verify exact dates, income limits, and required documents directly on the official MahaDBT portal before submitting.",
          summaryMr:
            "अर्ज करण्यापूर्वी अधिकृत महाडीबीटी पोर्टलवर अंतिम मुदत, उत्पन्न मर्यादा व कागदपत्रे तपासावीत.",
          sourceUrl: "https://mahadbt.maharashtra.gov.in/",
          deadline: new Date("2027-03-31T00:00:00Z"),
        },
        {
          type: "SKILL_TRAINING",
          titleEn: "BARTI Competitive Exam & Skill Fellowship Awareness",
          titleMr: "बार्टी (BARTI) स्पर्धा परीक्षा व कौशल्य प्रशिक्षण मार्गदर्शन",
          providerName: "Dr. Babasaheb Ambedkar Research & Training Institute (BARTI)",
          location: "Pune & Vidarbha Coaching Centers",
          qualification: "Graduates preparing for UPSC / MPSC / Banking / SSC",
          summaryEn:
            "Check official BARTI circulars for free coaching entrance exams and fellowship notifications.",
          summaryMr:
            "मोफत प्रशिक्षण प्रवेश परीक्षा व फेलोशिप जाहिरातींसाठी बार्टीच्या अधिकृत संकेतस्थळावर तपासा.",
          sourceUrl: "https://barti.in/",
          deadline: new Date("2027-02-28T00:00:00Z"),
        },
        {
          type: "VERIFIED_JOB",
          titleEn: "National Career Service (NCS) Verified Apprenticeship Registry",
          titleMr: "नॅशनल करिअर सर्व्हिस (NCS) प्रमाणित शिकाऊ संधी",
          providerName: "Ministry of Labour & Employment, Govt. of India",
          location: "Nagpur / Amravati / Pan-India",
          qualification: "ITI, Diploma & Graduate Candidates",
          summaryEn:
            "Official central portal for verified apprenticeship and public/private sector vacancies. Beware of fraudulent job offers asking for fees.",
          summaryMr:
            "प्रमाणित नोकरी व अप्रेंटिसशिपसाठी अधिकृत शासकीय पोर्टल. पैसे मागणाऱ्या बनावट जाहिरातींपासून सावध राहा.",
          sourceUrl: "https://www.ncs.gov.in/",
          deadline: new Date("2027-06-30T00:00:00Z"),
        },
      ],
    });
  }

  // 6. Community Events & Calendar
  const eventsData = [
    {
      slug: "savitribai-phule-jayanti-2027",
      titleEn: "Savitribai Phule Jayanti — Girls' Education & Mentoring Camp",
      titleMr: "सावित्रीबाई फुले जयंती — मुलींचे शिक्षण व मार्गदर्शन शिबिर",
      descriptionEn:
        "Community workshop on higher education pathways, scholarship literacy, and women's safety awareness across Nagpur and Wardha.",
      descriptionMr:
        "नागपूर व वर्धा जिल्ह्यांत उच्च शिक्षण संधी, शिष्यवृत्ती साक्षरता आणि महिला सुरक्षितता कार्यशाळा.",
      eventDate: new Date("2027-01-03T10:30:00+05:30"),
      venueEn: "Deekshabhoomi Community Hall Area, Nagpur",
      venueMr: "दीक्षाभूमी समुदाय सभागृह परिसर, नागपूर",
      district: "Nagpur",
      accessibilityInfoEn: "Ground-floor wheelchair accessible hall; Marathi & English handouts.",
      accessibilityInfoMr: "तळमजल्यावर व्हीलचेअर सुलभ प्रवेश; मराठी व इंग्रजी माहिती पत्रके उपलब्ध.",
      isCommunityCalendar: true,
    },
    {
      slug: "ambedkar-jayanti-2027-vidarbha",
      titleEn: "Dr. B. R. Ambedkar Jayanti — Education & Health Awareness Drive",
      titleMr: "डॉ. बाबासाहेब आंबेडकर जयंती — शिक्षण व आरोग्य जनजागृती अभियान",
      descriptionEn:
        "Honouring Babasaheb's call to 'Educate, Agitate, Organise' with textbook distribution, career desks, and blood/health awareness camps.",
      descriptionMr:
        "'शिका, संघटित व्हा, संघर्ष करा' या संदेशास अनुसरून पुस्तके वाटप, करिअर मार्गदर्शन व आरोग्य जनजागृती शिबिर.",
      eventDate: new Date("2027-04-14T09:00:00+05:30"),
      venueEn: "Amravati & Nagpur District Centres",
      venueMr: "अमरावती व नागपूर जिल्हा केंद्रे",
      district: "Amravati",
      accessibilityInfoEn: "Shaded seating, drinking water, and volunteer assistance desk.",
      accessibilityInfoMr: "सावलीची बैठक व्यवस्था, पिण्याचे पाणी व स्वयंसेवक मदत कक्ष.",
      isCommunityCalendar: true,
    },
    {
      slug: "dhammachakra-pravartan-din-2027",
      titleEn: "Dhammachakra Pravartan Din — Deekshabhoomi Community Help Desk",
      titleMr: "धम्मचक्र प्रवर्तन दिन — दीक्षाभूमी समुदाय मदत व माहिती कक्ष",
      descriptionEn:
        "Annual Nagpur help desk providing scholarship booklets, membership guidance, and water/welfare coordination for visiting families.",
      descriptionMr:
        "दीक्षाभूमी येथे येणाऱ्या समाज बांधवांसाठी शिष्यवृत्ती पुस्तिका, सदस्यत्व माहिती व मदत समन्वय कक्ष.",
      eventDate: new Date("2027-10-14T08:00:00+05:30"),
      venueEn: "Deekshabhoomi Campus Vicinity, Nagpur",
      venueMr: "दीक्षाभूमी परिसर, नागपूर",
      district: "Nagpur",
      accessibilityInfoEn: "Accessible ground booth with Marathi/Hindi/English volunteers.",
      accessibilityInfoMr: "मराठी, हिंदी व इंग्रजी बोलणाऱ्या स्वयंसेवकांसह सुलभ मदत कक्ष.",
      isCommunityCalendar: true,
    },
  ];

  for (const evt of eventsData) {
    await prisma.event.upsert({
      where: { slug: evt.slug },
      update: evt,
      create: evt,
    });
  }

  // 7. Resources & Transparency Documents
  const existingResources = await prisma.resourceItem.count();
  if (existingResources === 0) {
    await prisma.resourceItem.createMany({
      data: [
        {
          titleEn: "Society Membership Guidelines & Fee Policy (₹1,000 / ₹600)",
          titleMr: "सोसायटी सदस्यत्व नियमावली व शुल्क धोरण (₹१,००० / ₹६००)",
          category: "Membership",
          language: "BILINGUAL",
          descriptionEn:
            "Eligibility criteria (Indian citizen + Buddhist or Mahar), Caste Certificate verification process, and annual renewal schedule.",
          descriptionMr:
            "पात्रता निकष (भारतीय नागरिक + बौद्ध किंवा महार), जात प्रमाणपत्र पडताळणी प्रक्रिया व वार्षिक नूतनीकरण वेळापत्रक.",
          fileUrl: "/join-us",
          fileSizeLabel: "Web Guide",
        },
        {
          titleEn: "Maharashtra Post-Matric Scholarship Document Checklist",
          titleMr: "महाराष्ट्र मॅट्रिकोत्तर शिष्यवृत्ती आवश्यक कागदपत्र यादी",
          category: "Scholarships",
          language: "MR",
          descriptionEn:
            "Checklist of Caste Validity, Income Certificate, Bonafide, and Aadhaar seeding steps for students.",
          descriptionMr:
            "जात वैधता प्रमाणपत्र, उत्पन्न दाखला, बोनाफाईड व आधार संलग्न प्रक्रियेची संपूर्ण यादी.",
          fileUrl: "/education-careers",
          fileSizeLabel: "Checklist",
        },
      ],
    });
  }

  const existingTrans = await prisma.transparencyDocument.count();
  if (existingTrans === 0) {
    await prisma.transparencyDocument.createMany({
      data: [
        {
          docType: "POLICY",
          titleEn: "DPDP Privacy, Caste Certificate & Beneficiary Data Safeguard Policy",
          titleMr: "DPDP गोपनीयता, जात प्रमाणपत्र व लाभार्थी माहिती संरक्षण धोरण",
          fiscalYear: "2026-27",
          summaryPlainEn:
            "Explains minimal data collection, encrypted private storage for Caste Certificates, restricted Caseworker access, and correction/deletion contact routes.",
          summaryPlainMr:
            "किमान माहिती संकलन, जात प्रमाणपत्रांचे गोपनीय संकलन, मर्यादित केसवर्कर प्रवेश व माहिती दुरुस्ती प्रक्रियेचे स्पष्टीकरण.",
        },
        {
          docType: "ANNUAL_REPORT",
          titleEn: "Inaugural Transparency & Governance Framework (Pending Reg. Update)",
          titleMr: "प्रारंभिक पारदर्शकता व प्रशासन आराखडा (नोंदणी तपशील अद्ययावत करणे बाकी)",
          fiscalYear: "2026-27",
          summaryPlainEn:
            "Placeholder slot ready for signed audited financial statements, Charity Commissioner particulars, and annual activity reports.",
          summaryPlainMr:
            "स्वाक्षरीकृत लेखापरीक्षित आर्थिक अहवाल, धर्मादाय आयुक्त नोंदणी व वार्षिक कार्य अहवाल अपलोड करण्यासाठी राखीव.",
        },
      ],
    });
  }

  // 8. Sample Members demonstrating every stage of the 2-step workflow
  const existingMembers = await prisma.member.count();
  if (existingMembers === 0) {
    // Member 1: Pending Eligibility (awaiting Approver / Office-bearer)
    await prisma.member.create({
      data: {
        applicationRef: "APP-2026-100101",
        fullName: "Prashant Suryabhan Meshram",
        nationality: "Indian",
        communityCategory: "BUDDHIST",
        phone: "9822011223",
        email: "prashant.meshram@example.org",
        district: "Nagpur",
        taluka: "Nagpur Urban",
        address: "Indora Buddha Vihar Road, Nagpur 440017",
        occupation: "Civil Engineering Student",
        selfDeclarationAccepted: true,
        privacyConsentAccepted: true,
        codeOfConductAccepted: true,
        casteCertStorageKey: sampleCertKey,
        casteCertOriginalName: "prashant_caste_cert.pdf",
        casteCertMimeType: "application/pdf",
        casteCertSizeBytes: sampleCert.bytes.length,
        casteCertData: sampleCert.bytes,
        status: "PENDING_ELIGIBILITY",
        currentCycleYear: 0,
      },
    });

    // Member 2: Eligibility Approved & UPI Reference Submitted (awaiting Finance Reviewer)
    await prisma.member.create({
      data: {
        applicationRef: "APP-2026-100102",
        fullName: "Savita Rameshwar Ingle",
        nationality: "Indian",
        communityCategory: "MAHAR",
        phone: "9422133445",
        email: "savita.ingle@example.org",
        district: "Amravati",
        taluka: "Amravati",
        address: "Rajapeth, Amravati 444601",
        occupation: "Primary School Teacher",
        selfDeclarationAccepted: true,
        privacyConsentAccepted: true,
        codeOfConductAccepted: true,
        casteCertStorageKey: sampleCertKey,
        casteCertOriginalName: "savita_caste_cert.pdf",
        casteCertMimeType: "application/pdf",
        casteCertSizeBytes: sampleCert.bytes.length,
        casteCertData: sampleCert.bytes,
        status: "PENDING_FINANCE_REVIEW",
        eligibilityReviewedAt: new Date("2026-12-10T10:00:00Z"),
        eligibilityRemarks: "Caste certificate & Indian citizenship verified.",
        approverId: userMap["APPROVER"],
        currentCycleYear: 0,
        payments: {
          create: {
            cycleType: "INITIAL_YEAR_1",
            targetCycleYear: 1,
            amountInr: 1000,
            paymentMode: "UPI",
            upiReferenceUtr: "634512890456",
            payerUpiApp: "PhonePe",
            utrSubmittedAt: new Date("2026-12-11T14:20:00Z"),
            verificationStatus: "PENDING_FINANCE_REVIEW",
          },
        },
      },
    });

    // Member 3: Active Year 1 Member (ready for ₹600 Year 2 renewal testing)
    await prisma.member.create({
      data: {
        applicationRef: "APP-2025-090045",
        membershipId: "BAPV-NGP-2025-0001",
        fullName: "Nilesh Bhagwanrao Wankhede",
        nationality: "Indian",
        communityCategory: "BUDDHIST",
        phone: "9890554433",
        email: "nilesh.wankhede@example.org",
        district: "Nagpur",
        taluka: "Kamptee",
        address: "Kamptee, Nagpur 441002",
        occupation: "IT Analyst",
        selfDeclarationAccepted: true,
        privacyConsentAccepted: true,
        codeOfConductAccepted: true,
        casteCertStorageKey: sampleCertKey,
        casteCertOriginalName: "nilesh_caste_cert.pdf",
        casteCertMimeType: "application/pdf",
        casteCertSizeBytes: sampleCert.bytes.length,
        casteCertData: sampleCert.bytes,
        status: "ACTIVE",
        eligibilityReviewedAt: new Date("2025-12-15T11:00:00Z"),
        eligibilityRemarks: "Verified.",
        approverId: userMap["APPROVER"],
        currentCycleYear: 1,
        validFrom: new Date("2025-12-16T00:00:00Z"),
        validUntil: new Date("2026-12-20T00:00:00Z"),
        payments: {
          create: {
            cycleType: "INITIAL_YEAR_1",
            targetCycleYear: 1,
            amountInr: 1000,
            paymentMode: "UPI",
            upiReferenceUtr: "535011223344",
            payerUpiApp: "Google Pay",
            utrSubmittedAt: new Date("2025-12-15T16:00:00Z"),
            verificationStatus: "VERIFIED",
            verifierId: userMap["FINANCE_REVIEWER"],
            verifiedAt: new Date("2025-12-16T10:30:00Z"),
            receiptNumber: "RCPT-202512-10421",
            certificateNumber: "CERT-BAPV-2025-100001",
            certificateSentAt: new Date("2025-12-16T10:31:00Z"),
            coverageStart: new Date("2025-12-16T00:00:00Z"),
            coverageEnd: new Date("2026-12-20T00:00:00Z"),
          },
        },
      },
    });

    // Member 4: Lapsed returning member (missed renewal, still renews at ₹600!)
    await prisma.member.create({
      data: {
        applicationRef: "APP-2024-050012",
        membershipId: "BAPV-AKL-2024-0002",
        fullName: "Vandana Uttamrao Tayde",
        nationality: "Indian",
        communityCategory: "MAHAR",
        phone: "9765443322",
        email: "vandana.tayde@example.org",
        district: "Akola",
        taluka: "Akola",
        address: "Bhim Nagar, Akola 444001",
        occupation: "Social Worker",
        selfDeclarationAccepted: true,
        privacyConsentAccepted: true,
        codeOfConductAccepted: true,
        casteCertStorageKey: sampleCertKey,
        casteCertOriginalName: "vandana_caste_cert.pdf",
        casteCertMimeType: "application/pdf",
        casteCertSizeBytes: sampleCert.bytes.length,
        casteCertData: sampleCert.bytes,
        status: "LAPSED",
        eligibilityReviewedAt: new Date("2024-01-10T10:00:00Z"),
        eligibilityRemarks: "Verified.",
        approverId: userMap["APPROVER"],
        currentCycleYear: 1,
        validFrom: new Date("2024-01-12T00:00:00Z"),
        validUntil: new Date("2025-01-12T00:00:00Z"),
        payments: {
          create: {
            cycleType: "INITIAL_YEAR_1",
            targetCycleYear: 1,
            amountInr: 1000,
            paymentMode: "UPI",
            upiReferenceUtr: "401299887766",
            payerUpiApp: "BHIM",
            utrSubmittedAt: new Date("2024-01-11T12:00:00Z"),
            verificationStatus: "VERIFIED",
            verifierId: userMap["FINANCE_REVIEWER"],
            verifiedAt: new Date("2024-01-12T09:00:00Z"),
            receiptNumber: "RCPT-202401-22019",
            certificateNumber: "CERT-BAPV-2024-100002",
            certificateSentAt: new Date("2024-01-12T09:05:00Z"),
            coverageStart: new Date("2024-01-12T00:00:00Z"),
            coverageEnd: new Date("2025-01-12T00:00:00Z"),
          },
        },
      },
    });
  }

  // 9. Sample Volunteer, Help Case, and Grievance records for Admin testing
  if ((await prisma.volunteerApplication.count()) === 0) {
    await prisma.volunteerApplication.create({
      data: {
        volunteerRef: "VOL-2026-4012",
        fullName: "Kiran Madhukar Dongre",
        phone: "9850123456",
        email: "kiran.dongre@example.org",
        district: "Chandrapur",
        areasOfInterest: "Education Mentoring, Youth Empowerment",
        skills: "MPSC Guidance, Marathi/English Coaching",
        availability: "Weekends (4 hrs)",
        languages: "Marathi, Hindi, English",
        safeguardingAgreed: true,
        privacyConsent: true,
        status: "INDUCTED",
        assignedCoordinator: "Ashok Somkuwar",
      },
    });
  }

  if ((await prisma.helpRequest.count()) === 0) {
    await prisma.helpRequest.create({
      data: {
        caseRef: "HELP-2026-7810",
        applicantName: "Suresh Damodar Khobragade",
        phone: "9823445566",
        district: "Wardha",
        supportCategory: "Educational Scholarship Guidance",
        essentialSummary:
          "Seeking guidance on MahaDBT document verification for college engineering admission.",
        privacyConsent: true,
        status: "IN_ASSESSMENT",
        assignedCaseworkerId: userMap["WELFARE_CASEWORKER"],
      },
    });
  }

  if ((await prisma.grievanceTicket.count()) === 0) {
    await prisma.grievanceTicket.create({
      data: {
        ticketRef: "GRV-2026-3001",
        ticketType: "ENQUIRY",
        senderName: "Anjali Bhimrao Patil",
        phone: "9921001122",
        district: "Yavatmal",
        category: "District Chapter Contact",
        subject: "Enquiry about Yavatmal study circle schedule",
        message: "Please share timings for the upcoming student study circle in Yavatmal.",
        privacyConsent: true,
        status: "OPEN",
      },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
