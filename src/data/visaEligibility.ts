export type EntryStatus = 'visa-free' | 'visa-on-arrival' | 'e-visa' | 'visa-required'

export interface EligibilityGroup {
  status: EntryStatus
  nationalities: string[]
  note: string
}

export const EAC_MEMBERS = [
  'Kenya',
  'Uganda',
  'Tanzania',
  'Rwanda',
  'Burundi',
  'S. Sudan',
  'DR Congo',
]

export const AU_MEMBERS = [
  'Algeria', 'Angola', 'Benin', 'Botswana', 'Burkina Faso', 'Burundi', 'Cabo Verde',
  'Cameroon', 'Central African Republic', 'Chad', 'Comoros', 'Congo', 'DR Congo',
  "Côte d'Ivoire", 'Djibouti', 'Egypt', 'Equatorial Guinea', 'Eritrea', 'Eswatini',
  'Ethiopia', 'Gabon', 'Gambia', 'Ghana', 'Guinea', 'Guinea-Bissau', 'Kenya',
  'Lesotho', 'Liberia', 'Libya', 'Madagascar', 'Malawi', 'Mali', 'Mauritania',
  'Mauritius', 'Morocco', 'Mozambique', 'Namibia', 'Niger', 'Nigeria', 'Rwanda',
  'São Tomé and Príncipe', 'Senegal', 'Seychelles', 'Sierra Leone', 'Somalia',
  'South Africa', 'S. Sudan', 'Sudan', 'Tanzania', 'Togo', 'Tunisia', 'Uganda',
  'Zambia', 'Zimbabwe',
]

export const NATIONALITY_OPTIONS = [...EAC_MEMBERS, 'Other nationality']

export const eligibilityRules: Record<string, EligibilityGroup[]> = {
  uganda: [
    {
      status: 'visa-free',
      nationalities: ['EAC'],
      note: 'EAC citizens may enter with a passport or national ID. Students then convert to a Student Pass after admission.',
    },
    {
      status: 'e-visa',
      nationalities: ['OTHER'],
      note: 'Apply for a Student Pass through the Uganda e-Immigration portal before travel.',
    },
  ],
  kenya: [
    {
      status: 'visa-free',
      nationalities: ['EAC'],
      note: 'EAC citizens enter visa-free for short stays. Students obtain a Student Pass through the eVisa portal.',
    },
    {
      status: 'e-visa',
      nationalities: ['OTHER'],
      note: 'All travellers need an eTA before travel; students then convert to a Student Pass on arrival.',
    },
  ],
  tanzania: [
    {
      status: 'visa-free',
      nationalities: ['EAC'],
      note: 'EAC citizens enter visa-free for up to 90 days. Students then apply for a Student Residence Permit.',
    },
    {
      status: 'e-visa',
      nationalities: ['OTHER'],
      note: 'Apply for an entry e-visa before travel, then obtain a Student Residence Permit within 90 days of arrival.',
    },
  ],
  rwanda: [
    {
      status: 'visa-free',
      nationalities: ['AU'],
      note: 'African Union citizens enter visa-free. Students register a residence permit within 30 days of arrival.',
    },
    {
      status: 'e-visa',
      nationalities: ['OTHER'],
      note: 'Apply for a visa online through the Irembo portal, then register your student residence permit.',
    },
  ],
  burundi: [
    {
      status: 'visa-free',
      nationalities: ['EAC'],
      note: 'EAC citizens enter visa-free for short stays. Students arrange a student visa or permit for longer study.',
    },
    {
      status: 'visa-on-arrival',
      nationalities: ['OTHER'],
      note: 'Visa on arrival is available for many nationalities, but students should obtain a student visa at a Burundian embassy first.',
    },
  ],
  'south-sudan': [
    {
      status: 'visa-on-arrival',
      nationalities: ['EAC'],
      note: 'EAC citizens may obtain a visa on arrival. Students should still arrange a student visa before travel.',
    },
    {
      status: 'visa-required',
      nationalities: ['OTHER'],
      note: 'A student visa is required before arrival — apply at a South Sudanese embassy with your admission letter.',
    },
  ],
  'dr-congo': [
    {
      status: 'e-visa',
      nationalities: ['EAC'],
      note: 'DRC joined the EAC; e-visa facilities are expanding. Confirm current rules at the DGM before travel.',
    },
    {
      status: 'visa-required',
      nationalities: ['OTHER'],
      note: 'A long-stay student visa is required — apply at a DRC diplomatic mission well before departure.',
    },
  ],
  ethiopia: [
    {
      status: 'e-visa',
      nationalities: ['OTHER'],
      note: 'An e-visa is available for many nationalities. Students should secure a student visa through the Ethiopian embassy.',
    },
  ],
  somalia: [
    {
      status: 'visa-required',
      nationalities: ['OTHER'],
      note: 'A visa is required before arrival — apply through a Somali embassy with your admission letter and sponsor details.',
    },
  ],
}

function matchesGroup(group: EligibilityGroup, nationality: string): boolean {
  return group.nationalities.some((n) => {
    if (n === 'EAC') return EAC_MEMBERS.includes(nationality)
    if (n === 'AU') return AU_MEMBERS.includes(nationality)
    if (n === 'OTHER') return nationality === 'Other nationality' || n === 'OTHER'
    return n === nationality
  })
}

export function getEntryStatus(
  destinationSlug: string,
  nationality: string,
): { status: EntryStatus; note: string } | null {
  const groups = eligibilityRules[destinationSlug]
  if (!groups) return null
  const group = groups.find((g) => matchesGroup(g, nationality))
  return group ? { status: group.status, note: group.note } : null
}

export const entryStatusMeta: Record<EntryStatus, { label: string; icon: string; tone: string }> = {
  'visa-free': {
    label: 'Visa-free entry',
    icon: 'verified_user',
    tone: 'bg-secondary-container text-on-secondary-fixed',
  },
  'visa-on-arrival': {
    label: 'Visa on arrival',
    icon: 'touch_app',
    tone: 'bg-primary-container text-on-primary-container',
  },
  'e-visa': {
    label: 'E-visa / online application',
    icon: 'computer',
    tone: 'bg-accent/15 text-primary',
  },
  'visa-required': {
    label: 'Visa required before travel',
    icon: 'flight',
    tone: 'bg-error/10 text-error',
  },
}
