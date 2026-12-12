export const INITIAL_MEMBERSHIP_FEE_INR = 1000;
export const RENEWAL_MEMBERSHIP_FEE_INR = 600;

export const VIDARBHA_DISTRICTS = [
  "Nagpur",
  "Amravati",
  "Akola",
  "Buldhana",
  "Washim",
  "Yavatmal",
  "Wardha",
  "Bhandara",
  "Gondia",
  "Chandrapur",
  "Gadchiroli",
  "Outside Vidarbha (Diaspora)",
] as const;

export const DISTRICT_CODES: Record<string, string> = {
  Nagpur: "NGP",
  Amravati: "AMT",
  Akola: "AKL",
  Buldhana: "BLD",
  Washim: "WSM",
  Yavatmal: "YTL",
  Wardha: "WRD",
  Bhandara: "BHD",
  Gondia: "GND",
  Chandrapur: "CHD",
  Gadchiroli: "GDC",
  "Outside Vidarbha (Diaspora)": "DIA",
};

export const AMBEDKAR_QUOTES = {
  triad: {
    en: "Educate, Agitate, Organise",
    mr: "शिका, संघटित व्हा आणि संघर्ष करा",
    attributionEn: "Dr. B. R. Ambedkar",
    attributionMr: "डॉ. बाबासाहेब आंबेडकर",
  },
  womenProgress: {
    en: "I measure the progress of a community by the degree of progress which women have achieved.",
    mr: "एखाद्या समाजाची प्रगती मी त्या समाजातील महिलांनी केलेल्या प्रगतीवरून मोजतो.",
    attributionEn: "Dr. B. R. Ambedkar",
    attributionMr: "डॉ. बाबासाहेब आंबेडकर",
  },
  cultivationOfMind: {
    en: "Cultivation of mind should be the ultimate aim of human existence.",
    mr: "मनाचा विकास आणि सुसंस्कृतता हेच मानवी जीवनाचे अंतिम ध्येय असले पाहिजे.",
    attributionEn: "Dr. B. R. Ambedkar",
    attributionMr: "डॉ. बाबासाहेब आंबेडकर",
  },
} as const;

export const MAX_CASTE_CERT_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_CASTE_CERT_MIMES = [
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
] as const;
