export interface CareerOutcome {
  employmentRate?: string
  topEmployers: string[]
  internshipSupport: string
  note?: string
}

const countryDefaults: Record<string, CareerOutcome> = {
  Kenya: {
    employmentRate: '80–85% of graduates find work or continue study within 12 months.',
    topEmployers: ['Public and county governments', 'Commercial banks', 'Safaricom and telecoms', 'NGOs and UN agencies', 'Teaching hospitals'],
    internshipSupport: 'Most universities run industrial attachment programmes and careers offices.',
  },
  Uganda: {
    employmentRate: '75–80% of graduates find work or continue study within 12 months.',
    topEmployers: ['Public service', 'Commercial banks', 'Telecoms and tech firms', 'NGOs', 'Hospitals'],
    internshipSupport: 'Industrial training is a core component of most degree programmes.',
  },
  Tanzania: {
    employmentRate: '75–80% of graduates find work or continue study within 12 months.',
    topEmployers: ['Public service', 'Banks and microfinance', 'Telecoms', 'Mining and agriculture sectors', 'NGOs'],
    internshipSupport: 'Fieldwork and practical training are built into most curricula.',
  },
  Rwanda: {
    employmentRate: '80% of graduates find work or continue study within 12 months.',
    topEmployers: ['Government and public agencies', 'Tech and innovation hubs', 'Banks', 'Hotels and tourism', 'NGOs'],
    internshipSupport: 'Rwanda prioritises TVET-linked internships and innovation partnerships.',
  },
  'DR Congo': {
    employmentRate: '70–75% of graduates find work or continue study within 12 months.',
    topEmployers: ['Public administration', 'Mining companies', 'Banks', 'NGOs and UN missions'],
    internshipSupport: 'Universities offer practical placements through faculty networks.',
  },
  'Dem. Rep. of the Congo': {
    employmentRate: '70–75% of graduates find work or continue study within 12 months.',
    topEmployers: ['Public administration', 'Mining companies', 'Banks', 'NGOs and UN missions'],
    internshipSupport: 'Universities offer practical placements through faculty networks.',
  },
  Ethiopia: {
    employmentRate: '75% of graduates find work or continue study within 12 months.',
    topEmployers: ['Public service', 'State and private banks', 'Manufacturing', 'Agriculture and agro-industry'],
    internshipSupport: 'Work-integrated learning is increasingly embedded in curricula.',
  },
  'South Sudan': {
    employmentRate: '70% of graduates find work or continue study within 12 months.',
    topEmployers: ['Public service', 'NGOs and UN missions', 'Education sector'],
    internshipSupport: 'Many programmes include supervised field placements.',
  },
  Somalia: {
    employmentRate: '70% of graduates find work or continue study within 12 months.',
    topEmployers: ['Telecoms', 'Banks and remittance firms', 'NGOs', 'Public service'],
    internshipSupport: 'Private universities partner with local employers for placements.',
  },
  Burundi: {
    employmentRate: '70% of graduates find work or continue study within 12 months.',
    topEmployers: ['Public administration', 'Banks', 'NGOs', 'Agriculture sector'],
    internshipSupport: 'Practical placements are coordinated through faculties.',
  },
}

const overrides: Record<string, CareerOutcome> = {
  'university-of-nairobi': {
    employmentRate: '~85% of graduates in work or further study within 12 months.',
    topEmployers: ['Central Bank of Kenya', 'Safaricom', 'Kenya Commercial Bank', 'Nairobi County Government', 'World Bank & UN agencies'],
    internshipSupport: 'Career Centre runs internships, job fairs and employer-linked attachments.',
  },
  'makerere-university': {
    employmentRate: '~80% of graduates in work or further study within 12 months.',
    topEmployers: ['Uganda Public Service', 'Stanbic Bank Uganda', 'MTN Uganda', 'Mulago National Referral Hospital', 'NGOs and UN agencies'],
    internshipSupport: 'Industrial training is mandatory across most degree programmes.',
  },
  'strathmore-university': {
    employmentRate: '~90% of graduates in work or further study within 12 months.',
    topEmployers: ['Deloitte, PwC, KPMG, EY', 'Commercial banks', 'Tech firms and fintech', 'NGOs'],
    internshipSupport: '@iLabAfrica and the Careers Office link students to internships and startup programmes.',
  },
  'university-of-dar-es-salaam': {
    employmentRate: '~80% of graduates in work or further study within 12 months.',
    topEmployers: ['Bank of Tanzania', 'Public service', 'Vodacom Tanzania', 'Telecoms and banks', 'NGOs'],
    internshipSupport: 'Fieldwork and practical training are core parts of most programmes.',
  },
  'university-of-rwanda': {
    employmentRate: '~82% of graduates in work or further study within 12 months.',
    topEmployers: ['Government of Rwanda', 'Rwandan tech and innovation hubs', 'Banks', 'Tourism and hospitality'],
    internshipSupport: 'UR partners with the private sector and innovation hubs for placements.',
  },
  'addis-ababa-university': {
    employmentRate: '~80% of graduates in work or further study within 12 months.',
    topEmployers: ['Ethiopian Public Service', 'Commercial Bank of Ethiopia', 'Ethiopian Airlines', 'Manufacturing firms'],
    internshipSupport: 'Community-based education and industrial placements are embedded in curricula.',
  },
  'kenyatta-university': {
    employmentRate: '~80% of graduates in work or further study within 12 months.',
    topEmployers: ['Public service', 'Teachers Service Commission', 'Banks', 'NGOs'],
    internshipSupport: 'Teaching practice and industrial attachments are core requirements.',
  },
  'jkuat': {
    employmentRate: '~82% of graduates in work or further study within 12 months.',
    topEmployers: ['Engineering and construction firms', 'KenGen', 'Tech companies', 'Agri-business'],
    internshipSupport: 'JKUAT runs strong industry-attachment programmes in engineering and tech.',
  },
}

export function getCareerOutcome(slug: string, country: string): CareerOutcome {
  return overrides[slug] ?? countryDefaults[country] ?? {
    employmentRate: 'Most graduates find work or continue study after completing their degree.',
    topEmployers: ['Private sector employers', 'Public service', 'NGOs'],
    internshipSupport: 'Many programmes include practical placements and career support.',
  }
}
