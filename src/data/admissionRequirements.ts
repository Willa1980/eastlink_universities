export type FieldId = 'cs' | 'eng' | 'med' | 'nur' | 'bus' | 'law' | 'agri' | 'edu'

export interface FieldInfo {
  id: FieldId
  label: string
  icon: string
  subjects: string[]
  samplePrograms: string[]
}

export const FIELDS: Record<FieldId, FieldInfo> = {
  cs: {
    id: 'cs',
    label: 'Computer Science & IT',
    icon: 'code',
    subjects: ['Mathematics', 'English', 'Physics / ICT'],
    samplePrograms: ['BSc Computer Science', 'BSc Software Engineering', 'BSc Information Technology', 'BSc Information Systems'],
  },
  eng: {
    id: 'eng',
    label: 'Engineering & Technology',
    icon: 'engineering',
    subjects: ['Mathematics', 'Physics', 'Chemistry'],
    samplePrograms: ['BSc Civil Engineering', 'BSc Mechanical Engineering', 'BSc Electrical Engineering', 'BSc Computer Engineering'],
  },
  med: {
    id: 'med',
    label: 'Medicine & Health Sciences',
    icon: 'medical_services',
    subjects: ['Biology', 'Chemistry', 'Physics or Mathematics'],
    samplePrograms: ['Bachelor of Medicine & Surgery (MBChB)', 'Bachelor of Pharmacy', 'Bachelor of Dentistry'],
  },
  nur: {
    id: 'nur',
    label: 'Nursing & Midwifery',
    icon: 'healing',
    subjects: ['Biology', 'Chemistry', 'Mathematics / English'],
    samplePrograms: ['BSc Nursing', 'BSc Midwifery', 'Diploma in Nursing'],
  },
  bus: {
    id: 'bus',
    label: 'Business & Management',
    icon: 'business',
    subjects: ['Mathematics', 'English', 'Economics / Commerce'],
    samplePrograms: ['BCom Accounting', 'BBA', 'BSc Economics', 'BSc Finance'],
  },
  law: {
    id: 'law',
    label: 'Law & Legal Studies',
    icon: 'gavel',
    subjects: ['English', 'Literature', 'History / Civics'],
    samplePrograms: ['Bachelor of Laws (LLB)'],
  },
  agri: {
    id: 'agri',
    label: 'Agriculture & Veterinary',
    icon: 'grass',
    subjects: ['Biology', 'Chemistry', 'Agriculture / Mathematics'],
    samplePrograms: ['BSc Agriculture', 'BSc Veterinary Medicine', 'BSc Forestry', 'BSc Food Science'],
  },
  edu: {
    id: 'edu',
    label: 'Education & Teaching',
    icon: 'menu_book',
    subjects: ['English', 'Mathematics / Science', 'Two teaching subjects'],
    samplePrograms: ['Bachelor of Education (B.Ed)', 'BA with Education', 'BSc with Education'],
  },
}

export const FIELD_ORDER: FieldId[] = ['med', 'eng', 'cs', 'law', 'bus', 'nur', 'agri', 'edu']

export interface RequirementSet {
  grades: string[]
  subjects: string[]
  language: string[]
  certificates: string[]
}

export interface CountryProfile {
  name: string
  exam: string
  baseline: RequirementSet
}

export const COUNTRY_PROFILES: CountryProfile[] = [
  {
    name: 'Kenya',
    exam: 'KCSE (Kenya Certificate of Secondary Education)',
    baseline: {
      grades: [
        'Minimum KCSE mean grade C+ (plus) for degree programmes.',
        'Diploma and certificate programmes accept C (plain) and above.',
        'Competitive programmes (medicine, engineering, law) typically require B- (minus) or above.',
      ],
      subjects: [],
      language: [
        'English is the medium of instruction — a strong pass in KCSE English (C+ or better) is expected.',
        'International students may substitute with IELTS 6.0 or TOEFL 80+.',
      ],
      certificates: [
        'KCSE certificate and secondary school leaving certificate',
        'Academic transcripts / report cards',
        'Birth certificate',
        'National ID or passport',
        'Four passport-size photographs',
        'Two recommendation letters (for competitive programmes)',
        'Medical fitness certificate (for health sciences)',
      ],
    },
  },
  {
    name: 'Uganda',
    exam: 'UACE / UCE (Uganda Advanced & Ordinary Level)',
    baseline: {
      grades: [
        'At least two principal passes at UACE (A-level) in relevant subjects.',
        'A UCE (O-level) certificate with at least five credits including English and Mathematics.',
        'Competitive programmes (medicine, law) require higher grades at both levels.',
      ],
      subjects: [],
      language: [
        'English is the medium of instruction — a credit pass in UCE English is required.',
        'International students may substitute with IELTS 6.0 or TOEFL 80+.',
      ],
      certificates: [
        'UCE and UACE certificates',
        'Academic transcripts',
        'Birth certificate',
        'Passport or national ID',
        'Four passport-size photographs',
        'Recommendation letter (for competitive programmes)',
      ],
    },
  },
  {
    name: 'Tanzania',
    exam: 'ACSEE / CSEE (NECTA Form Six & Form Four)',
    baseline: {
      grades: [
        'At least two principal passes at ACSEE (Form Six) in relevant subjects.',
        'A CSEE (Form Four) certificate at Division I–III.',
        'Programmes taught in Kiswahili may require a pass in Kiswahili; English-medium programmes require English.',
      ],
      subjects: [],
      language: [
        'English is the medium of instruction in most degree programmes — a credit in CSEE English is expected.',
        'Kiswahili-medium programmes require a pass in Kiswahili.',
        'International students may substitute with IELTS 6.0 or TOEFL 80+.',
      ],
      certificates: [
        'CSEE and ACSEE certificates',
        'Academic transcripts',
        'Birth certificate',
        'Passport or national ID',
        'Four passport-size photographs',
        'Recommendation letter (for competitive programmes)',
      ],
    },
  },
  {
    name: 'Rwanda',
    exam: 'A2 (Upper Secondary / RNEC)',
    baseline: {
      grades: [
        'An A2 certificate in the relevant combination (science, humanities or business).',
        'Competitive programmes use combination points — typically 35–45 points depending on the field.',
        'Medicine, engineering and health sciences require the highest point thresholds.',
      ],
      subjects: [],
      language: [
        'English is the medium of instruction at most universities — strong English is required.',
        'Kinyarwanda and French may be required for some programmes.',
        'International students may substitute with IELTS 6.0 or TOEFL 80+.',
      ],
      certificates: [
        'A2 certificate and national exam results',
        'Academic transcripts',
        'Birth certificate',
        'National ID or passport',
        'Four passport-size photographs',
        'Recommendation letter (for competitive programmes)',
      ],
    },
  },
  {
    name: 'Burundi',
    exam: 'Baccalauréat (A2)',
    baseline: {
      grades: [
        'Baccalauréat (A2) with at least 50% overall.',
        'Competitive faculties (medicine, engineering, law) require 55–60%+ and often an entrance exam.',
        'The science series (Math-Physique, Biochimie) is required for technical and health programmes.',
      ],
      subjects: [],
      language: [
        'French is the main language of instruction — fluency in French is required.',
        'English-taught programmes may require IELTS 6.0 or TOEFL 80+.',
        'Kiswahili is useful for some professional programmes.',
      ],
      certificates: [
        'Baccalauréat certificate and transcripts',
        'Birth certificate',
        'National ID or passport',
        'Four passport-size photographs',
        'Medical fitness certificate (for health sciences)',
        'Recommendation letter (for competitive faculties)',
      ],
    },
  },
  {
    name: 'S. Sudan',
    exam: 'National secondary school certificate / entrance exam',
    baseline: {
      grades: [
        'A national secondary school certificate (or equivalent, e.g. KCSE) with good passes.',
        'Some universities administer their own entrance examination.',
        'Sciences and competitive programmes require higher grades in the relevant subjects.',
      ],
      subjects: [],
      language: [
        'English is the medium of instruction — a strong pass in English is required.',
        'International students may substitute with IELTS 6.0 or TOEFL 80+.',
      ],
      certificates: [
        'Secondary school certificate and transcripts',
        'National exam results',
        'Birth certificate',
        'Passport or national ID',
        'Four passport-size photographs',
        'Recommendation letter',
      ],
    },
  },
  {
    name: 'DR Congo',
    exam: 'Diplôme d\u2019État (Baccalauréat)',
    baseline: {
      grades: [
        'Diplôme d\u2019État (Baccalauréat) with at least 60% overall.',
        'Competitive faculties (medicine, polytechnic) require 70%+ and often an entrance exam.',
        'The science option (Bio-Chimie, Math-Physique) is required for technical and health programmes.',
      ],
      subjects: [],
      language: [
        'French is the language of instruction — strong French is required.',
        'English-taught programmes may require IELTS 6.0 or TOEFL 80+.',
      ],
      certificates: [
        'Diplôme d\u2019État certificate and transcripts',
        'Birth certificate',
        'National ID or passport',
        'Four passport-size photographs',
        'Medical fitness certificate (for health sciences)',
        'Recommendation letter (for competitive faculties)',
      ],
    },
  },
  {
    name: 'Ethiopia',
    exam: 'EHEEE (University entrance exam)',
    baseline: {
      grades: [
        'A secondary school leaving certificate plus a competitive score on the national university entrance exam (EHEEE).',
        'Science-stream programmes require high scores in Biology, Chemistry and Physics.',
        'Arts and social science programmes require high scores in the relevant humanities subjects.',
      ],
      subjects: [],
      language: [
        'English is the medium of instruction at university — a good pass in English is required.',
        'Amharic is used in some professional contexts.',
        'International students may substitute with IELTS 6.0 or TOEFL 80+.',
      ],
      certificates: [
        'Secondary school leaving certificate and transcripts',
        'EHEEE results slip',
        'Birth certificate',
        'National ID or passport',
        'Four passport-size photographs',
        'Recommendation letter',
      ],
    },
  },
  {
    name: 'Somalia',
    exam: 'Secondary school leaving certificate + entrance exam',
    baseline: {
      grades: [
        'A secondary school leaving certificate (SSC) or equivalent.',
        'Most universities require sitting the university entrance examination — competitive scores are needed for popular programmes.',
        'Sciences require strong grades in Mathematics, Biology, Chemistry and Physics.',
      ],
      subjects: [],
      language: [
        'English is the medium of instruction at most universities — strong English is required.',
        'Somali is used for some professional and legal programmes.',
        'International students may substitute with IELTS 6.0 or TOEFL 80+.',
      ],
      certificates: [
        'Secondary school leaving certificate and transcripts',
        'National exam results',
        'Birth certificate',
        'Passport or national ID',
        'Four passport-size photographs',
        'Recommendation letter',
      ],
    },
  },
]

interface UniversityGradeOverride {
  universityId: string
  grades: Partial<Record<FieldId, string[]>>
}

export const UNIVERSITY_GRADE_OVERRIDES: UniversityGradeOverride[] = [
  {
    universityId: 'uon',
    grades: {
      med: ['KCSE mean grade A- (minus).', 'Minimum B+ in each of Biology, Chemistry, and Physics or Mathematics.'],
      eng: ['KCSE mean grade B+ (plus).', 'Minimum B (plain) in Mathematics and Physics.'],
      cs: ['KCSE mean grade B- (minus).', 'Minimum B- (minus) in Mathematics.'],
      law: ['KCSE mean grade B+ (plus).', 'Strong performance in English and Kiswahili.'],
      bus: ['KCSE mean grade C+ (plus).', 'Minimum C+ in Mathematics and English.'],
      nur: ['KCSE mean grade B (plain).', 'Minimum B in Biology and Chemistry.'],
    },
  },
  {
    universityId: 'ku',
    grades: {
      med: ['KCSE mean grade B+ (plus).', 'Minimum B+ in Biology and Chemistry.'],
      eng: ['KCSE mean grade B (plain).', 'Minimum B in Mathematics and Physics.'],
      cs: ['KCSE mean grade C+ (plus).', 'Minimum C+ in Mathematics.'],
      law: ['KCSE mean grade B (plain).', 'Strong performance in English.'],
      bus: ['KCSE mean grade C+ (plus).', 'Minimum C+ in Mathematics.'],
      edu: ['KCSE mean grade C+ (plus).'],
    },
  },
  {
    universityId: 'jkuat',
    grades: {
      eng: ['KCSE mean grade B (plain).', 'Minimum B in Mathematics and Physics.'],
      cs: ['KCSE mean grade B- (minus).', 'Minimum B- in Mathematics.'],
      agri: ['KCSE mean grade B- (minus).', 'Minimum B- in Biology and Chemistry.'],
      bus: ['KCSE mean grade C+ (plus).'],
    },
  },
  {
    universityId: 'strathmore',
    grades: {
      bus: ['KCSE mean grade B (plain).', 'Minimum B in Mathematics and English.'],
      cs: ['KCSE mean grade B (plain).', 'Minimum B in Mathematics.'],
      law: ['KCSE mean grade B (plain).', 'Strong performance in English.'],
    },
  },
  {
    universityId: 'makerere',
    grades: {
      med: ['UACE: two principal passes at A or ABB+ in Biology and Chemistry.', 'Subsidiary Physics and/or Mathematics required.', 'UCE with at least six credits including English.'],
      eng: ['UACE: two principal passes in Mathematics and Physics.', 'UCE credits in Mathematics, Physics and English.'],
      cs: ['UACE: two principal passes including Mathematics.', 'UCE certificate required.'],
      law: ['UACE: two principal passes including English or Literature.', 'UCE with at least six credits.'],
      bus: ['UACE: two principal passes including Economics or Mathematics.', 'UCE certificate required.'],
      nur: ['UACE: two principal passes in Biology and Chemistry.', 'UCE certificate required.'],
      edu: ['UACE: two principal passes.', 'UCE certificate required.'],
    },
  },
  {
    universityId: 'kyambogo',
    grades: {
      eng: ['UACE: two principal passes including Mathematics and Physics.', 'UCE certificate required.'],
      cs: ['UACE: two principal passes including Mathematics.', 'UCE certificate required.'],
      edu: ['UACE: two principal passes.', 'UCE certificate required.'],
    },
  },
  {
    universityId: 'must',
    grades: {
      med: ['UACE: two principal passes in Biology and Chemistry — highly competitive.', 'UCE with at least six credits including English.'],
    },
  },
  {
    universityId: 'uds',
    grades: {
      med: ['ACSEE: two principal passes in Biology and Chemistry (minimum C grades).', 'Subsidiary Mathematics or Physics required.', 'CSEE at Division I\u2013III.'],
      eng: ['ACSEE: two principal passes in Mathematics and Physics.', 'CSEE at Division I\u2013III.'],
      cs: ['ACSEE: two principal passes including Mathematics.', 'CSEE at Division I\u2013III.'],
      law: ['ACSEE: two principal passes including English or History.', 'CSEE at Division I\u2013III.'],
      bus: ['ACSEE: two principal passes.', 'CSEE at Division I\u2013III.'],
      nur: ['ACSEE: two principal passes in Biology and Chemistry.', 'CSEE at Division I\u2013III.'],
    },
  },
  {
    universityId: 'muhas',
    grades: {
      med: ['ACSEE: three principal passes in Biology, Chemistry and Physics (or Mathematics).', 'CSEE at Division I\u2013II.'],
      nur: ['ACSEE: two principal passes in Biology and Chemistry.', 'CSEE at Division I\u2013II.'],
    },
  },
  {
    universityId: 'udom',
    grades: {
      cs: ['ACSEE: two principal passes including Mathematics.', 'CSEE at Division I\u2013III.'],
      bus: ['ACSEE: two principal passes.', 'CSEE at Division I\u2013III.'],
      edu: ['ACSEE: two principal passes.', 'CSEE at Division I\u2013III.'],
    },
  },
  {
    universityId: 'sua',
    grades: {
      agri: ['ACSEE: two principal passes in Biology and Chemistry (or Agriculture).', 'CSEE at Division I\u2013III.'],
      bus: ['ACSEE: two principal passes.', 'CSEE at Division I\u2013III.'],
    },
  },
  {
    universityId: 'ur',
    grades: {
      med: ['A2 in PCB combination (Biology, Chemistry, Physics) with 45+ points.', 'Minimum A in Biology and Chemistry.'],
      eng: ['A2 in PCM combination (Physics, Chemistry, Mathematics) with 45+ points.', 'Minimum A in Mathematics and Physics.'],
      cs: ['A2 with Mathematics — 40+ points.'],
      nur: ['A2 in PCB combination with 40+ points.'],
      law: ['A2 humanities combination with 35+ points.', 'Strong English and Literature.'],
      bus: ['A2 with Mathematics or Economics — 35+ points.'],
      agri: ['A2 with Biology and Chemistry — 40+ points.'],
      edu: ['A2 with 30+ points.'],
    },
  },
  {
    universityId: 'rp',
    grades: {
      eng: ['A2 or TVET certificate with 35+ points in the relevant track.'],
      cs: ['A2 or TVET certificate with 35+ points in the relevant track.'],
    },
  },
  {
    universityId: 'aau',
    grades: {
      med: ['EHEEE with 75%+ in the science stream (Biology, Chemistry, Physics).'],
      eng: ['EHEEE with 70%+ including Mathematics and Physics.'],
      cs: ['EHEEE with 65%+ including Mathematics.'],
      law: ['EHEEE with 65%+ with strong English.'],
      bus: ['EHEEE with 60%+.'],
      edu: ['EHEEE with 60%+.'],
    },
  },
  {
    universityId: 'ub',
    grades: {
      med: ['Baccalaur\u00e9at A2 (Biochimie) with 60%+.', 'Entrance examination required.'],
      eng: ['Baccalaur\u00e9at A2 (Math-Physique) with 55%+.'],
      cs: ['Baccalaur\u00e9at A2 with 55%+.', 'Entrance examination required.'],
      law: ['Baccalaur\u00e9at A2 with 55%+.'],
      bus: ['Baccalaur\u00e9at A2 with 50%+.'],
    },
  },
  {
    universityId: 'uj',
    grades: {
      med: ['Secondary certificate with strong grades in Biology, Chemistry and Physics.', 'Entrance examination required.'],
      eng: ['Secondary certificate with good grades in Mathematics and Physics.', 'Entrance examination required.'],
      cs: ['Secondary certificate with good grades in Mathematics.', 'Entrance examination required.'],
      law: ['Secondary certificate with strong English.', 'Entrance examination required.'],
      bus: ['Secondary certificate.', 'Entrance examination required.'],
    },
  },
  {
    universityId: 'ukin',
    grades: {
      med: ['Dipl\u00f4me d\u2019\u00c9tat with 70%+ in the Bio-Chimie option.', 'Entrance examination required.'],
      eng: ['Dipl\u00f4me d\u2019\u00c9tat with 60%+ in the Math-Physique option.', 'Entrance examination required.'],
      cs: ['Dipl\u00f4me d\u2019\u00c9tat with 60%+.', 'Entrance examination required.'],
      law: ['Dipl\u00f4me d\u2019\u00c9tat with 60%+.', 'Strong command of French.'],
      bus: ['Dipl\u00f4me d\u2019\u00c9tat with 55%+.'],
    },
  },
  {
    universityId: 'mu',
    grades: {
      med: ['Secondary certificate plus a high entrance-exam score in Biology, Chemistry and Physics.'],
      cs: ['Secondary certificate plus a strong entrance-exam score in Mathematics.'],
      law: ['Secondary certificate plus a strong entrance-exam score in English and Somali.'],
      bus: ['Secondary certificate plus a pass in the entrance examination.'],
    },
  },
]

const PROGRAM_FIELD_KEYWORDS: Array<[string[], FieldId]> = [
  [['medicine', 'surgery', 'dentistry', 'pharmacy', 'public health', 'medical', 'clinical', 'health', 'nutrition'], 'med'],
  [['nursing', 'midwifery'], 'nur'],
  [['engineering', 'engineer', 'architecture', 'construction', 'technical', 'polytechnic'], 'eng'],
  [['computer', 'software', 'information', 'informatics', 'ict', 'data', 'cyber', 'multimedia'], 'cs'],
  [['law', 'legal', 'juris'], 'law'],
  [['business', 'commerce', 'management', 'account', 'accounting', 'finance', 'economics', 'marketing', 'human resource', 'hrm', 'banking', 'tourism', 'hospitality', 'procurement', 'supply', 'insurance', 'entrepreneurship'], 'bus'],
  [['education', 'teaching', 'teacher', 'pedagogy', 'curriculum'], 'edu'],
  [['agriculture', 'agricultural', 'agronomy', 'veterinary', 'forestry', 'food science', 'agribusiness', 'animal', 'environment'], 'agri'],
]

export function mapProgramToField(name: string, uniFields: string[]): FieldId {
  const lower = name.toLowerCase()
  for (const [keywords, field] of PROGRAM_FIELD_KEYWORDS) {
    if (keywords.some((k) => lower.includes(k))) return field
  }
  const fallback = uniFields.find((f): f is FieldId => f in FIELDS)
  return fallback ?? 'cs'
}

export function getCountryProfile(countryName: string): CountryProfile | undefined {
  return COUNTRY_PROFILES.find((c) => c.name === countryName)
}

export const NATIONALITIES: string[] = [
  ...COUNTRY_PROFILES.map((c) => c.name),
  'Other / International',
]

export const INTERNATIONAL_PROFILE: CountryProfile = {
  name: 'Other / International',
  exam: 'Recognised secondary qualification (A-Levels, IB, WAEC, SAT, etc.)',
  baseline: {
    grades: [
      'Equivalent to at least two principal passes (A-Level) or a KCSE mean grade of C+.',
      'Equivalence is assessed by the university using recognised qualification frameworks.',
      'Competitive programmes (medicine, engineering, law) require higher standing and possibly an entrance exam.',
    ],
    subjects: [],
    language: [
      'English proficiency is required — IELTS 6.0 or TOEFL 80+, unless your prior education was in English.',
      'French-medium programmes (Burundi, DR Congo) require fluency in French.',
    ],
    certificates: [
      'Secondary school certificate and official transcripts (with certified translation)',
      'Recognised English proficiency test result (if applicable)',
      'Birth certificate',
      'Passport',
      'Four passport-size photographs',
      'Recommendation letters (for competitive programmes)',
    ],
  },
}

export function getField(fieldId: FieldId): FieldInfo {
  return FIELDS[fieldId]
}

export function getRequirementSet(
  countryName: string,
  universityId: string,
  fieldId: FieldId,
): RequirementSet {
  const profile = getCountryProfile(countryName) ?? INTERNATIONAL_PROFILE
  const field = getField(fieldId)
  const override = UNIVERSITY_GRADE_OVERRIDES.find((u) => u.universityId === universityId)

  const grades = override?.grades[fieldId] ?? profile?.baseline.grades ?? []
  const subjects = field.subjects
  const language = profile?.baseline.language ?? ['English proficiency required.']
  const certificates = profile?.baseline.certificates ?? []

  return { grades, subjects, language, certificates }
}
