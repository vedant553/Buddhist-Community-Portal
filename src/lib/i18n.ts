export type Locale = "en" | "mr";

export function resolveLocale(input?: string | null): Locale {
  return input === "mr" ? "mr" : "en";
}

export const UI_COPY = {
  en: {
    greeting: "Namo Buddhaya • Jai Bhim",
    societyShort: "BAP Vidarbha Help Association Society",
    langToggleLabel: "मराठी",
    langToggleNext: "mr" as Locale,
    nav: {
      home: "Home",
      about: "About Us",
      ourWork: "Our Work",
      opportunities: "Education & Careers",
      getHelp: "Get Help",
      events: "Events",
      resources: "Resources",
      transparency: "Transparency",
      contact: "Contact",
      joinUs: "Join Us",
      volunteer: "Volunteer",
      admin: "Admin Portal",
    },
    hero: {
      badge: "Vidarbha Community Welfare & Educational Gateway",
      title:
        "To build an educated, organised, empowered and compassionate Buddhist community in Vidarbha.",
      subtitle:
        "Advancing education, livelihood, social support, equal opportunity, youth development and collective action—guided by constitutional values, Dr. Babasaheb Ambedkar’s legacy, and Vidarbha’s district and diaspora networks.",
      ctaJoin: "Become a Member",
      ctaHelp: "Request Guidance / Help",
      ctaVolunteer: "Volunteer With Us",
    },
    membership: {
      title: "Society Membership & Annual Renewal",
      subtitle:
        "Membership is open exclusively to Indian citizens from the Buddhist or Mahar community upon eligibility verification and UPI payment confirmation.",
      year1Title: "First Year Membership",
      year1Price: "₹1,000",
      year1Desc:
        "Paid via Society UPI only after an authorised Office-bearer verifies your self-declaration and Caste Certificate.",
      renewalTitle: "Year 2 Onwards Renewal",
      renewalPrice: "₹600 / year",
      renewalDesc:
        "Applicable for all returning members from Year 2 onwards—even if a prior renewal year was missed.",
      workflowTitle: "How Verification & Certificate Delivery Works",
      steps: [
        "Submit application details, self-declaration, and Caste Certificate document (PDF/JPG/PNG).",
        "Office-bearer verifies eligibility and Caste Certificate (no automatic approval).",
        "Once approved, pay ₹1,000 (Year 1) or ₹600 (Renewal) via Society UPI and submit your UPI Reference (UTR).",
        "Finance Reviewer verifies the UPI reference and issues your official Membership ID, Receipt, and PDF Certificate.",
      ],
    },
    footer: {
      privacy: "Privacy Notice (DPDP)",
      terms: "Terms of Use",
      disclaimer: "Disclaimer",
      accessibility: "Accessibility",
      grievance: "Grievance & Contact",
      adminPortal: "Staff / Admin Portal",
      copyright:
        "Buddhist Ambedkarait People's Vidarbha Help Association Society. All rights reserved.",
    },
  },
  mr: {
    greeting: "नमो बुद्धाय • जय भीम",
    societyShort: "बौद्ध आंबेडकरवादी पीपल्स विदर्भ हेल्प असोसिएशन सोसायटी",
    langToggleLabel: "English",
    langToggleNext: "en" as Locale,
    nav: {
      home: "मुख्यपृष्ठ",
      about: "आमच्याबद्दल",
      ourWork: "आमचे कार्य",
      opportunities: "शिक्षण व करिअर",
      getHelp: "मदत मिळवा",
      events: "कार्यक्रम",
      resources: "संसाधने",
      transparency: "पारदर्शकता",
      contact: "संपर्क",
      joinUs: "सदस्य व्हा",
      volunteer: "स्वयंसेवक",
      admin: "प्रशासक पोर्टल",
    },
    hero: {
      badge: "विदर्भ समुदाय कल्याण आणि शैक्षणिक माहिती केंद्र",
      title:
        "विदर्भात सुशिक्षित, संघटित, सक्षम आणि करुणामय बौद्ध समाज घडविणे.",
      subtitle:
        "शिक्षण, रोजगार, सामाजिक सहाय्य, समान संधी, युवक विकास आणि सामूहिक कार्यातून प्रगती—संवैधानिक मूल्ये, डॉ. बाबासाहेब आंबेडकर यांचा वारसा आणि विदर्भातील जिल्हा व प्रवासी समुदाय जाळ्याद्वारे जोडणारे व्यासपीठ.",
      ctaJoin: "सदस्यत्व नोंदणी",
      ctaHelp: "मदत / मार्गदर्शन विनंती",
      ctaVolunteer: "स्वयंसेवक व्हा",
    },
    membership: {
      title: "सोसायटी सदस्यत्व आणि वार्षिक नूतनीकरण",
      subtitle:
        "सोसायटीचे सदस्यत्व केवळ भारतीय नागरिक आणि बौद्ध किंवा महार समुदायातील व्यक्तींसाठी पात्रता पडताळणी व यूपीआय (UPI) शुल्क पुष्टीनंतर खुले आहे.",
      year1Title: "प्रथम वर्ष सदस्यत्व शुल्क",
      year1Price: "₹१,०००",
      year1Desc:
        "अधिकृत पदाधिकाऱ्यांकडून स्वयं-घोषणापत्र व जात प्रमाणपत्र पडताळणी झाल्यानंतरच सोसायटीच्या यूपीआयद्वारे भरावे.",
      renewalTitle: "दुसऱ्या वर्षापासून नूतनीकरण",
      renewalPrice: "₹६०० / वर्ष",
      renewalDesc:
        "दुसऱ्या वर्षापासून सर्व जुन्या सदस्यांसाठी लागू—मागील वर्षाचे नूतनीकरण चुकले तरी नूतनीकरण शुल्क ₹६०० राहील.",
      workflowTitle: "पडताळणी व प्रमाणपत्र वितरण प्रक्रिया",
      steps: [
        "प्राथमिक माहिती, स्वयं-घोषणापत्र आणि जात प्रमाणपत्र दस्तऐवज (PDF/JPG/PNG) अपलोड करा.",
        "अधिकृत पदाधिकारी पात्रता आणि जात प्रमाणपत्राची पडताळणी करतील (स्वयंचलित मंजुरी नाही).",
        "पात्रता मंजूर झाल्यावर ₹१,००० (प्रथम वर्ष) किंवा ₹६०० (नूतनीकरण) यूपीआयद्वारे भरून UPI संदर्भ क्रमांक (UTR) नोंदवा.",
        "वित्त समीक्षक (Finance Reviewer) यूपीआय संदर्भ तपासून अधिकृत सदस्यत्व क्रमांक, पावती आणि पीडीएफ प्रमाणपत्र देतील.",
      ],
    },
    footer: {
      privacy: "गोपनीयता धोरण (DPDP)",
      terms: "वापराच्या अटी",
      disclaimer: "अस्वीकरण",
      accessibility: "सुलभता (Accessibility)",
      grievance: "तक्रार निवारण व संपर्क",
      adminPortal: "प्रशासक पोर्टल",
      copyright:
        "बौद्ध आंबेडकरवादी पीपल्स विदर्भ हेल्प असोसिएशन सोसायटी. सर्व हक्क राखीव.",
    },
  },
} as const;
