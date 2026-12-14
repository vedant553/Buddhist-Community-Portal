export type MemberRole = "LEADERSHIP" | "EXECUTIVE";

export interface Member {
  id: string;
  nameEn: string;
  nameMr: string;
  designationEn: string;
  designationMr: string;
  role: MemberRole;
  image?: string;
  order: number;
}

export const MEMBERS: Member[] = [
  // Leadership — office bearers
  {
    id: "president",
    nameEn: "Dr. Sanjay Khobragade",
    nameMr: "डॉ. संजय खोब्रागडे",
    designationEn: "President",
    designationMr: "अध्यक्ष",
    role: "LEADERSHIP",
    order: 1,
  },
  {
    id: "vice-president",
    nameEn: "Mr. Ravindrababu Borkar",
    nameMr: "श्री. रविंद्रबाबू बॉरकर",
    designationEn: "Vice President",
    designationMr: "उपाध्यक्ष",
    role: "LEADERSHIP",
    order: 2,
  },
  {
    id: "secretary",
    nameEn: "Mrs. Sunita Khillare",
    nameMr: "सौ. सुनीता खिल्लारे",
    designationEn: "Secretary",
    designationMr: "सचिव",
    role: "LEADERSHIP",
    order: 3,
  },
  {
    id: "joint-secretary",
    nameEn: "Adv. Anup Chorpagar",
    nameMr: "एड. अनुप चोर्घपगर",
    designationEn: "Joint Secretary",
    designationMr: "संयुक्त सचिव",
    role: "LEADERSHIP",
    order: 4,
  },
  {
    id: "treasurer",
    nameEn: "Mr. R. N. Kamble",
    nameMr: "श्री. आर. एन. कांबळे",
    designationEn: "Treasurer",
    designationMr: "कोषाध्यक्ष",
    role: "LEADERSHIP",
    order: 5,
  },
  {
    id: "joint-treasurer",
    nameEn: "Mrs. Archana Tembhekar",
    nameMr: "सौ. अर्चना टेंभेकर",
    designationEn: "Joint Treasurer",
    designationMr: "संयुक्त कोषाध्यक्ष",
    role: "LEADERSHIP",
    order: 6,
  },
  // Executive members
  {
    id: "sumit-dhanke",
    nameEn: "Mr. Sumit Dhanke",
    nameMr: "श्री. सुमित धनके",
    designationEn: "Executive Member",
    designationMr: "कार्यकारी सदस्य",
    role: "EXECUTIVE",
    order: 7,
  },
  {
    id: "madhuri-meshram",
    nameEn: "Mrs. Madhuri Meshram",
    nameMr: "सौ. मधुरी मेश्राम",
    designationEn: "Executive Member",
    designationMr: "कार्यकारी सदस्य",
    role: "EXECUTIVE",
    order: 8,
  },
  {
    id: "prajakta-gondane",
    nameEn: "Mrs. Prajakta Gondane",
    nameMr: "सौ. प्राजक्ता गोंडाणे",
    designationEn: "Executive Member",
    designationMr: "कार्यकारी सदस्य",
    role: "EXECUTIVE",
    order: 9,
  },
  {
    id: "mahendra-ingle",
    nameEn: "Mr. Mahendra Ingle",
    nameMr: "श्री. महेंद्र इंगळे",
    designationEn: "Executive Member",
    designationMr: "कार्यकारी सदस्य",
    role: "EXECUTIVE",
    order: 10,
  },
  {
    id: "pravin-ganvir",
    nameEn: "Mr. Pravin Ganvir",
    nameMr: "श्री. प्रवीन गणवीर",
    designationEn: "Executive Member",
    designationMr: "कार्यकारी सदस्य",
    role: "EXECUTIVE",
    order: 11,
  },
  {
    id: "vinod-wankhade",
    nameEn: "Mr. Vinod Wankhade",
    nameMr: "श्री. विनोद वानखेडे",
    designationEn: "Executive Member",
    designationMr: "कार्यकारी सदस्य",
    role: "EXECUTIVE",
    order: 12,
  },
  {
    id: "sangeeta-mohod",
    nameEn: "Mrs. Sangeeta Mohod",
    nameMr: "सौ. संगीता मोहोड",
    designationEn: "Executive Member",
    designationMr: "कार्यकारी सदस्य",
    role: "EXECUTIVE",
    order: 13,
  },
] as const;

export const LEADERSHIP_MEMBERS = MEMBERS.filter((m) => m.role === "LEADERSHIP").sort((a, b) => a.order - b.order);
export const EXECUTIVE_MEMBERS = MEMBERS.filter((m) => m.role === "EXECUTIVE").sort((a, b) => a.order - b.order);
