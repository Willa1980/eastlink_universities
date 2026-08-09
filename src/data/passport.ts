export interface PassportInfo {
  slug: string
  country: string
  validity: string
  blankPages: string
  entryRequirement: string
  travelDocuments: string[]
  renewal: {
    where: string
    timeline: string
    note: string
    phone?: string
    website?: string
  }
}

export const passportCountries: PassportInfo[] = [
  {
    slug: 'uganda',
    country: 'Uganda',
    validity: 'Valid for at least 6 months beyond your intended stay',
    blankPages: 'At least 1 blank page for the entry stamp',
    entryRequirement: 'EAC citizens can enter with a national ID or passport. Most other nationalities need a Uganda e-visa (Student Pass) before travel.',
    travelDocuments: [
      'Valid passport (6 months validity)',
      'Uganda student visa (eVisa printed copy)',
      'Admission letter from the university',
      'Yellow fever vaccination certificate',
      'Proof of sufficient funds',
      '2 passport-sized photos',
    ],
    renewal: {
      where: 'Directorate of Citizenship and Immigration Control (DCIC), Kampala',
      timeline: 'Apply 2–4 weeks before expiry',
      note: 'Student passes are renewable annually while you are enrolled.',
      phone: '+256 414 236 002',
      website: 'visas.immigration.go.ug',
    },
  },
  {
    slug: 'kenya',
    country: 'Kenya',
    validity: 'Valid for at least 6 months beyond your intended stay',
    blankPages: 'At least 1 blank page for the entry stamp',
    entryRequirement: 'All travellers need an eTA (Electronic Travel Authorisation) before travel. Students then convert to a Student Pass on arrival.',
    travelDocuments: [
      'Valid passport (6 months validity)',
      'Kenya eTA approval',
      'Admission letter from the university',
      'Yellow fever vaccination certificate (if arriving from a risk country)',
      'Proof of sufficient funds',
      'Return or onward ticket',
    ],
    renewal: {
      where: 'Department of Immigration Services, Nairobi (eCitizen portal)',
      timeline: 'Student pass renewals submitted 3 months before expiry',
      note: 'Renewals are done online through eCitizen.',
      website: 'ecitizen.go.ke',
    },
  },
  {
    slug: 'tanzania',
    country: 'Tanzania',
    validity: 'Valid for at least 6 months beyond your intended stay',
    blankPages: 'At least 1 blank page for the entry stamp',
    entryRequirement: 'Visa on arrival or e-visa for most nationalities; students obtain a Student Residence Permit after arrival.',
    travelDocuments: [
      'Valid passport (6 months validity)',
      'Visa (e-visa or visa on arrival)',
      'Admission letter from the university',
      'Yellow fever vaccination certificate',
      'Proof of sufficient funds',
      'Return or onward ticket',
    ],
    renewal: {
      where: 'Immigration Services Department (IDS), Dar es Salaam',
      timeline: 'Start the process 2–3 months before your permit expires',
      note: 'Residence/student permits are renewable at immigration offices.',
      phone: '+255 22 211 0146',
      website: 'immigration.go.tz',
    },
  },
  {
    slug: 'rwanda',
    country: 'Rwanda',
    validity: 'Valid for at least 6 months beyond your intended stay',
    blankPages: 'At least 1 blank page for the entry stamp',
    entryRequirement: 'Visa-free for African Union citizens; other nationalities apply for a visa. Students register a residence permit within 30 days of arrival.',
    travelDocuments: [
      'Valid passport (6 months validity)',
      'Visa (if your nationality requires one)',
      'Admission letter from the university',
      'Proof of sufficient funds',
      '2 passport-sized photos',
    ],
    renewal: {
      where: 'Directorate General of Immigration and Emigration (DGIE), Kigali',
      timeline: 'Apply before your current permit expires',
      note: 'Residence permits are issued after arriving with your admission letter.',
      website: 'migration.gov.rw',
    },
  },
  {
    slug: 'burundi',
    country: 'Burundi',
    validity: 'Valid for at least 6 months beyond your intended stay',
    blankPages: 'At least 1 blank page for the entry stamp',
    entryRequirement: 'Visa on arrival for many nationalities; students convert to a student/residence permit after arrival.',
    travelDocuments: [
      'Valid passport (6 months validity)',
      'Visa (on arrival if applicable)',
      'Admission letter from the university',
      'Proof of sufficient funds',
      'Yellow fever vaccination certificate',
    ],
    renewal: {
      where: 'Direction Générale de la Migration (DGM), Bujumbura',
      timeline: 'Start 30 days before expiry',
      note: 'Student permits are linked to your university enrolment.',
    },
  },
  {
    slug: 'south-sudan',
    country: 'S. Sudan',
    validity: 'Valid for at least 6 months beyond your intended stay',
    blankPages: 'At least 2 blank pages',
    entryRequirement: 'Visa required before travel for most nationalities. Student visas are arranged with the university’s letter.',
    travelDocuments: [
      'Valid passport (6 months validity)',
      'South Sudan visa (obtained before travel)',
      'Admission letter from the university',
      'University sponsorship letter',
      'Proof of sufficient funds',
      'Yellow fever vaccination certificate',
    ],
    renewal: {
      where: 'Directorate of Nationality, Passports & Immigration (DNPI), Juba',
      timeline: 'Renew residence permits before they expire',
      note: 'Your university usually assists with the residence permit process.',
    },
  },
  {
    slug: 'dr-congo',
    country: 'DR Congo',
    validity: 'Valid for at least 6 months beyond your intended stay',
    blankPages: 'At least 2 blank pages',
    entryRequirement: 'Visa required for most nationalities (apply in advance). Students obtain a student visa at a DRC embassy before travel.',
    travelDocuments: [
      'Valid passport (6 months validity)',
      'DRC student visa',
      'Admission letter from the university',
      'Proof of sufficient funds',
      'Yellow fever vaccination certificate',
    ],
    renewal: {
      where: 'Direction Générale de Migration (DGM), Kinshasa',
      timeline: 'Apply 30–60 days before expiry',
      note: 'Student visas are renewed through the DGM in Kinshasa.',
    },
  },
  {
    slug: 'ethiopia',
    country: 'Ethiopia',
    validity: 'Valid for at least 6 months beyond your intended stay',
    blankPages: 'At least 1 blank page',
    entryRequirement: 'e-visa or visa on arrival for many nationalities; students register with immigration after arrival.',
    travelDocuments: [
      'Valid passport (6 months validity)',
      'Ethiopia e-visa',
      'Admission letter from the university',
      'Proof of sufficient funds',
      'Yellow fever vaccination certificate (if arriving from a risk country)',
    ],
    renewal: {
      where: 'Immigration, Nationality & Vital Events Agency, Addis Ababa',
      timeline: 'Start renewals 1–2 months before expiry',
      note: 'Student residence permits are processed at the agency office.',
      website: 'ethiovisit.com',
    },
  },
  {
    slug: 'somalia',
    country: 'Somalia',
    validity: 'Valid for at least 6 months beyond your intended stay',
    blankPages: 'At least 2 blank pages',
    entryRequirement: 'Visa required before arrival for most nationalities; apply through a Somali embassy.',
    travelDocuments: [
      'Valid passport (6 months validity)',
      'Somali visa (obtained before arrival)',
      'Admission letter from the university',
      'Proof of sufficient funds',
      'Yellow fever vaccination certificate',
    ],
    renewal: {
      where: 'Immigration & Border Control, Mogadishu',
      timeline: 'Apply before your visa or permit expires',
      note: 'Check with the Somali embassy for the latest student visa rules.',
    },
  },
]

export function getPassportInfoBySlug(slug: string): PassportInfo | undefined {
  return passportCountries.find((c) => c.slug === slug)
}
