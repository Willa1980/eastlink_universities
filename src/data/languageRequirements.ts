export interface LanguageRequirement {
  english: string
  alternative?: string
  note?: string
}

const countryDefaults: Record<string, LanguageRequirement> = {
  Kenya: {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for international applicants.',
    alternative: 'Kenyan nationals are exempt — their KCSE English credit satisfies the requirement.',
    note: 'Universities may ask for higher scores for Medicine, Law or Journalism programmes.',
  },
  Uganda: {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for international applicants.',
    alternative: 'Ugandan nationals with a UACE English credit are exempt.',
  },
  Tanzania: {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for international applicants.',
    alternative: 'Tanzanian nationals with a CSEE/ACSEE English credit are exempt.',
  },
  Rwanda: {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for English-taught programmes.',
    alternative: 'Rwandan nationals are exempt for English-taught programmes.',
  },
  Burundi: {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for English-taught programmes.',
    alternative: 'French is the main language of instruction — fluency in French is required.',
  },
  'DR Congo': {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for English-taught programmes.',
    alternative: 'French is the language of instruction — strong French is required.',
  },
  'Dem. Rep. of the Congo': {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for English-taught programmes.',
    alternative: 'French is the language of instruction — strong French is required.',
  },
  Ethiopia: {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for English-taught programmes.',
    alternative: 'Ethiopian nationals with a strong national exam English result may be exempt.',
  },
  Somalia: {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for international applicants.',
  },
  'South Sudan': {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for international applicants.',
  },
  Djibouti: {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for English-taught programmes.',
    alternative: 'French is widely used — fluency in French is an advantage.',
  },
  Eritrea: {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for international applicants.',
  },
  'Central African Republic': {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for English-taught programmes.',
    alternative: 'French is the language of instruction — strong French is required.',
  },
}

const overrides: Record<string, LanguageRequirement> = {
  'university-of-nairobi': {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for international applicants.',
    alternative: 'Kenyan nationals are exempt — KCSE English credit satisfies the requirement.',
    note: 'Higher thresholds may apply for Medicine, Law and postgraduate programmes.',
  },
  'makerere-university': {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for international applicants.',
    alternative: 'Ugandan nationals with a UACE English credit are exempt.',
  },
  'strathmore-university': {
    english: 'IELTS 6.5 (overall) or TOEFL iBT 90+ recommended.',
    note: 'Strathmore teaches in English and may request an English interview for borderline cases.',
  },
  'university-of-dar-es-salaam': {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for international applicants.',
    alternative: 'Tanzanian nationals with a CSEE/ACSEE English credit are exempt.',
  },
  'university-of-rwanda': {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for English-taught programmes.',
  },
  'university-of-burundi': {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for English-taught programmes.',
    alternative: 'French is the main language of instruction — fluency in French is required.',
  },
  'addis-ababa-university': {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for English-taught programmes.',
  },
  'kampala-international-university': {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for international applicants.',
  },
  'kigali-independent-university': {
    english: 'IELTS 6.0 (overall) or TOEFL iBT 80+ for English-taught programmes.',
  },
}

export function getLanguageRequirement(slug: string, country: string): LanguageRequirement {
  return overrides[slug] ?? countryDefaults[country] ?? {
    english: 'English proficiency is required — confirm the exact IELTS/TOEFL threshold with the university.',
  }
}
