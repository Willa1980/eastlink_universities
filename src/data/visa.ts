export interface VisaFee {
  category: string;
  amount: string;
  note?: string;
}

export interface VisaRequirement {
  title: string;
  detail: string;
}

export interface VisaDocument {
  name: string;
  detail: string;
}

export interface VisaLink {
  label: string;
  url: string;
  description?: string;
}

export interface ImmigrationContact {
  name: string;
  detail: string;
}

export interface Embassy {
  city: string;
  address: string;
  phone?: string;
}

export interface Step {
  title: string;
  detail: string;
}

export interface VisaResidencePermit {
  summary: string;
  steps: string[];
  cost: string;
}

export interface VisaCountry {
  slug: string;
  name: string;
  icon: string;
  visaRequired: boolean;
  visaName: string;
  summary: string;
  processingTime: string;
  renewal: string;
  residencePermit?: VisaResidencePermit;
  immigrationRules?: string[];
  requirements: VisaRequirement[];
  documents: VisaDocument[];
  fees: VisaFee[];
  steps: Step[];
  links: VisaLink[];
  immigrationContacts: ImmigrationContact[];
  embassies: Embassy[];
  faq: { q: string; a: string }[];
}

export const visaCountries: VisaCountry[] = [
  {
    slug: 'uganda',
    name: 'Uganda',
    icon: 'public',
    visaRequired: true,
    visaName: 'Student Pass',
    summary:
      'International students must obtain a Student Pass from the Directorate of Citizenship and Immigration Control (DCIC) before commencing studies in Uganda.',
    processingTime: '4–6 weeks',
    renewal: 'Student passes are issued for the duration of the study programme and can be renewed annually at the DCIC head office in Kampala.',
    requirements: [
      { title: 'Valid Passport', detail: 'Valid for at least 6 months beyond the intended stay, with two blank pages.' },
      { title: 'Admission Letter', detail: 'An admission letter from a recognised Ugandan university or institution.' },
      { title: 'Proof of Funds', detail: 'Bank statements or a sponsorship letter showing sufficient funds for tuition and living costs.' },
      { title: 'Medical Clearance', detail: 'Recent medical examination results where requested by immigration.' },
    ],
    documents: [
      { name: 'Passport biodata page copy', detail: 'Clear colour copy of the passport page.' },
      { name: 'Admission letter', detail: 'Original or certified copy from the university.' },
      { name: 'Passport photographs', detail: 'Two recent passport-sized photos on a white background.' },
      { name: 'Financial proof', detail: 'Latest 6 months of bank statements or a notarised sponsorship letter.' },
      { name: 'Application form', detail: 'Completed DCIC student pass application form.' },
    ],
    fees: [
      { category: 'Student Pass (initial)', amount: 'USD 100–200', note: 'Fees vary by nationality and duration.' },
      { category: 'Renewal', amount: 'USD 50–100', note: 'Annual renewal subject to immigration fees.' },
      { category: 'Multiple Entry Permit', amount: 'USD 150', note: 'Recommended for students who travel frequently.' },
    ],
    steps: [
      { title: 'Receive admission letter', detail: 'Secure admission from a recognised Ugandan institution.' },
      { title: 'Prepare documents', detail: 'Gather passport, photos, financial proof and the completed application form.' },
      { title: 'Submit application', detail: 'Apply online or in person at the DCIC offices in Kampala.' },
      { title: 'Pay the fee', detail: 'Pay the applicable visa fee at the designated bank or online portal.' },
      { title: 'Collect your pass', detail: 'Receive the student pass and register with your university.' },
    ],
    links: [
      { label: 'Uganda e-Immigration Portal', url: 'https://visas.immigration.go.ug', description: 'Apply online for student passes and permits.' },
      { label: 'Directorate of Citizenship and Immigration', url: 'https://www.immigration.go.ug', description: 'Official immigration information and forms.' },
    ],
    immigrationContacts: [
      { name: 'DCIC Headquarters – Kampala', detail: 'Plot 2 Jinja Road, Kampala · +256 414 234 800 · info@immigration.go.ug' },
      { name: 'Entebbe Airport Immigration', detail: 'Entebbe International Airport · +256 414 320 400' },
    ],
    embassies: [
      { city: 'Kampala', address: 'Plot 2 Jinja Road, Kampala', phone: '+256 414 234 800' },
      { city: 'Nairobi', address: 'Uganda High Commission, Nairobi, Kenya' },
    ],
    residencePermit: {
      summary: 'The Student Pass doubles as your residence authorisation and is issued for the duration of your programme.',
      steps: [
        'Register at the DCIC headquarters in Kampala with your admission letter',
        'Complete the student pass application form',
        'Pay the permit fee at the designated bank or online portal',
        'Collect your pass and register with your university',
      ],
      cost: 'USD 100–200 / yr',
    },
    immigrationRules: [
      'Register with the DCIC within 90 days of arrival.',
      'Students may work part-time only with written permission from immigration.',
      'Carry your passport and pass at all times.',
      'Report any change of address or institution to immigration.',
      'Renew your pass before it expires to avoid fines or overstay penalties.',
    ],
    faq: [
      { q: 'Can I work while studying in Uganda?', a: 'Student pass holders may undertake limited part-time work with written permission from immigration.' },
      { q: 'When should I apply?', a: 'Apply at least 6–8 weeks before your programme starts, as processing can take 4–6 weeks.' },
    ],
  },
  {
    slug: 'kenya',
    name: 'Kenya',
    icon: 'star',
    visaRequired: true,
    visaName: 'Student Pass',
    summary:
      'International students in Kenya require a Student Pass issued by the Department of Immigration Services through the eVisa portal.',
    processingTime: '2–5 weeks',
    renewal: 'Student passes are typically valid for one academic year and must be renewed before expiry at the Department of Immigration Services in Nairobi.',
    requirements: [
      { title: 'Valid Passport', detail: 'Valid for at least 6 months with at least two blank pages.' },
      { title: 'Admission Letter', detail: 'Admission letter from a Kenyan university accredited by the Commission for University Education.' },
      { title: 'Proof of Financial Support', detail: 'Evidence of funds to cover fees and living expenses for the study period.' },
      { title: 'Valid Health Insurance', detail: 'Medical cover recognised in Kenya.' },
      { title: 'Police Clearance', detail: 'Certificate of good conduct from the country of origin where required.' },
    ],
    documents: [
      { name: 'Passport biodata page', detail: 'Clear colour scan of the passport page.' },
      { name: 'Admission letter', detail: 'From the enrolling Kenyan university.' },
      { name: 'Passport photographs', detail: 'Two recent passport-size photos.' },
      { name: 'Financial proof', detail: 'Bank statements or a scholarship/bursary letter.' },
      { name: 'Health insurance', detail: 'Proof of valid medical cover in Kenya.' },
      { name: 'eVisa application form', detail: 'Completed online application via the eVisa portal.' },
    ],
    fees: [
      { category: 'Student Pass', amount: 'KES 10,000–20,000', note: 'Approximate; varies by duration and nationality.' },
      { category: 'Single Entry Student Visa', amount: 'USD 50', note: 'For initial entry to Kenya.' },
      { category: 'Alien ID / Permit', amount: 'KES 5,000', note: 'May apply to long-term students.' },
    ],
    steps: [
      { title: 'Secure admission', detail: 'Gain admission to a Kenyan university and receive your letter.' },
      { title: 'Apply on eVisa portal', detail: 'Create an account and submit the student pass application online.' },
      { title: 'Upload documents', detail: 'Attach passport, admission letter, photos and financial proof.' },
      { title: 'Pay fees', detail: 'Make the online payment via M-Pesa or card.' },
      { title: 'Receive approval', detail: 'Collect your pass and complete biometric registration on arrival.' },
    ],
    links: [
      { label: 'Kenya eVisa Portal', url: 'https://www.evisa.go.ke', description: 'Apply and pay for student visas and passes online.' },
      { label: 'Department of Immigration Services', url: 'https://www.immigration.go.ke', description: 'Official immigration information.' },
    ],
    immigrationContacts: [
      { name: 'Department of Immigration Services – Nairobi', detail: 'Nyayo House, Kenyatta Avenue, Nairobi · +254 20 222 2022' },
      { name: 'Jomo Kenyatta Intl Airport', detail: 'JKIA Immigration Desk, Nairobi · +254 20 822 1111' },
    ],
    embassies: [
      { city: 'Nairobi', address: 'Kenya Immigration HQ, Nyayo House, Nairobi', phone: '+254 20 222 2022' },
      { city: 'Kampala', address: 'Kenya High Commission, Kampala, Uganda' },
    ],
    residencePermit: {
      summary: 'Students staying beyond 90 days must hold a Student Pass and may be required to register for an Alien ID.',
      steps: [
        'Apply for the Student Pass via the eVisa portal',
        'Complete biometric registration on arrival',
        'Register for an Alien ID if staying beyond 90 days',
        'Renew the pass annually before expiry',
      ],
      cost: 'KES 10,000–20,000',
    },
    immigrationRules: [
      'Register at the Department of Immigration Services within the required period after arrival.',
      'Part-time work is generally restricted; a separate work permit may be required.',
      'Carry your passport and pass at all times.',
      'Notify immigration of address or institution changes.',
      'Renew your Student Pass before it expires.',
    ],
    faq: [
      { q: 'Can I work part-time on a student pass?', a: 'Part-time work is generally restricted; check the terms of your pass or apply for a work permit separately.' },
      { q: 'Do I need an alien ID?', a: 'Students staying beyond 90 days may be required to register and obtain an alien ID from immigration.' },
    ],
  },
  {
    slug: 'tanzania',
    name: 'Tanzania',
    icon: 'terrain',
    visaRequired: true,
    visaName: 'Student Residence Permit',
    summary:
      'Students in Tanzania need a Student Residence Permit from the Immigration Services Department after arrival, and may require an entry visa first.',
    processingTime: '3–6 weeks',
    renewal: 'Residence permits are issued per academic year and must be renewed through the Immigration Services Department before expiry.',
    requirements: [
      { title: 'Valid Passport', detail: 'Valid for the duration of the intended stay.' },
      { title: 'Admission Letter', detail: 'From a registered Tanzanian higher learning institution.' },
      { title: 'Proof of Funds', detail: 'Evidence of ability to meet tuition and living costs.' },
      { title: 'Medical Examination', detail: 'Medical report from a recognised hospital where required.' },
    ],
    documents: [
      { name: 'Passport copy', detail: 'Colour copy of the passport biodata page.' },
      { name: 'Admission letter', detail: 'From the Tanzanian institution.' },
      { name: 'Passport photos', detail: 'Four recent passport-size photos.' },
      { name: 'Financial proof', detail: 'Bank statement or sponsorship letter.' },
      { name: 'Residence permit form', detail: 'Completed immigration application form.' },
    ],
    fees: [
      { category: 'Student Residence Permit', amount: 'USD 100–150 / yr', note: 'Varies by institution and duration.' },
      { category: 'Entry Visa', amount: 'USD 50', note: 'For students from visa-required countries.' },
      { category: 'Renewal', amount: 'USD 100', note: 'Per academic year.' },
    ],
    steps: [
      { title: 'Receive admission', detail: 'Secure admission at a Tanzanian university.' },
      { title: 'Obtain entry visa', detail: 'If required, apply for an entry visa at a Tanzanian embassy before travel.' },
      { title: 'Arrive and apply', detail: 'Apply for the residence permit within the first 90 days of arrival.' },
      { title: 'Submit documents', detail: 'Provide all required documents to the Immigration Services Department.' },
      { title: 'Collect permit', detail: 'Receive your student residence permit.' },
    ],
    links: [
      { label: 'Tanzania Immigration', url: 'https://www.immigration.go.tz', description: 'Residence permit and visa information.' },
      { label: 'e-Immigration Services', url: 'https://eservices.immigration.go.tz', description: 'Online permit applications.' },
    ],
    immigrationContacts: [
      { name: 'Immigration HQ – Dar es Salaam', detail: 'Kivukoni Front, Dar es Salaam · +255 22 211 8520' },
      { name: 'Julius Nyerere Intl Airport', detail: 'Immigration Desk, Dar es Salaam · +255 22 284 2533' },
    ],
    embassies: [
      { city: 'Dar es Salaam', address: 'Immigration Services Dept, Kivukoni, Dar es Salaam', phone: '+255 22 211 8520' },
      { city: 'Kampala', address: 'Tanzania High Commission, Kampala, Uganda' },
    ],
    residencePermit: {
      summary: 'Students must apply for a Student Residence Permit within 90 days of arrival; it is issued per academic year.',
      steps: [
        'Enter with a valid passport and entry visa (if required)',
        'Apply for the residence permit within 90 days of arrival',
        'Submit documents at the Immigration Services Department',
        'Collect your permit and begin study',
      ],
      cost: 'USD 100–150 / yr',
    },
    immigrationRules: [
      'Apply for the residence permit within the first 90 days of arrival.',
      'Study can begin while the residence permit application is in progress.',
      'Health insurance is strongly recommended and often requested.',
      'Renew the permit through the Immigration Services Department each academic year.',
      'Keep your passport and permit documents accessible at all times.',
    ],
    faq: [
      { q: 'When must I apply for the residence permit?', a: 'Within 90 days of arrival in Tanzania; study can begin while the application is in progress.' },
      { q: 'Is medical insurance mandatory?', a: 'Health insurance is strongly recommended and often requested by immigration.' },
    ],
  },
  {
    slug: 'rwanda',
    name: 'Rwanda',
    icon: 'flag',
    visaRequired: true,
    visaName: 'Student Visa / Residence Permit',
    summary:
      'Rwanda offers an e-visa system. Students may enter on a visitor visa and convert to a student residence permit, or apply directly via the Irembo platform.',
    processingTime: '3–7 days (online)',
    renewal: 'Student permits are issued for the study period and renewed annually through the Irembo government services platform.',
    requirements: [
      { title: 'Valid Passport', detail: 'Valid for at least 6 months beyond the stay.' },
      { title: 'Admission Letter', detail: 'From a Rwandan university recognised by the HEC.' },
      { title: 'Proof of Funds', detail: 'Bank statement or sponsorship evidence.' },
      { title: 'Health Insurance', detail: 'Valid medical insurance covering the stay in Rwanda.' },
    ],
    documents: [
      { name: 'Passport biodata page', detail: 'Colour scan of the passport.' },
      { name: 'Admission letter', detail: 'From the Rwandan institution.' },
      { name: 'Passport photos', detail: 'Two recent photos.' },
      { name: 'Financial proof', detail: 'Bank statements or scholarship letter.' },
      { name: 'Insurance certificate', detail: 'Health cover valid in Rwanda.' },
    ],
    fees: [
      { category: 'Single Entry Visa', amount: 'USD 30', note: 'For visitors; some nationalities are visa-free.' },
      { category: 'East Africa Tourist Visa', amount: 'USD 100', note: 'Multi-entry across Rwanda, Kenya and Uganda.' },
      { category: 'Student Permit', amount: 'USD 60–100 / yr', note: 'Approximate processing fee.' },
    ],
    steps: [
      { title: 'Secure admission', detail: 'Receive admission from a Rwandan university.' },
      { title: 'Apply online', detail: 'Submit your visa/permit application via the Irembo e-services portal.' },
      { title: 'Upload documents', detail: 'Attach passport, admission letter, funds and insurance.' },
      { title: 'Pay the fee', detail: 'Pay securely online.' },
      { title: 'Receive approval', detail: 'Download your approved visa and travel.' },
    ],
    links: [
      { label: 'Rwanda e-Visa / Irembo', url: 'https://irembo.gov.rw', description: 'Apply online for visas and residence permits.' },
      { label: 'Rwanda Directorate General of Immigration', url: 'https://www.migration.gov.rw', description: 'Official immigration information.' },
    ],
    immigrationContacts: [
      { name: 'Immigration HQ – Kigali', detail: 'Nyarugenge, Kigali · +250 788 192 300 · helpdesk@migration.gov.rw' },
      { name: 'Kigali International Airport', detail: 'Immigration Desk, Kigali · +250 788 330 000' },
    ],
    embassies: [
      { city: 'Kigali', address: 'Rwanda Immigration, Nyarugenge, Kigali', phone: '+250 788 192 300' },
      { city: 'Kampala', address: 'Rwanda High Commission, Kampala, Uganda' },
    ],
    residencePermit: {
      summary: 'Students register a residence permit through the Irembo platform within 30 days of arrival.',
      steps: [
        'Enter on a valid visa or visa-free entry (if eligible)',
        'Apply for the residence permit via Irembo',
        'Upload your admission letter, funds proof and insurance',
        'Receive approval and download your permit',
      ],
      cost: 'USD 60–100 / yr',
    },
    immigrationRules: [
      'Register your residence permit within 30 days of arrival.',
      'African Union citizens enter visa-free.',
      'Students must hold valid health insurance.',
      'Renew the permit annually through Irembo.',
      'Notify the Directorate General of Immigration of any changes.',
    ],
    faq: [
      { q: 'Which nationalities are visa-free?', a: 'EAC member states and many Commonwealth and African countries enter visa-free for short stays; verify via the e-visa portal.' },
      { q: 'Can I apply for the permit before arrival?', a: 'Yes, Rwanda processes student residence applications online before travel.' },
    ],
  },
  {
    slug: 'burundi',
    name: 'Burundi',
    icon: 'water_drop',
    visaRequired: true,
    visaName: 'Student Visa',
    summary:
      'International students require a student visa from the Burundian Directorate General of Migration, typically obtained at a Burundian embassy before travel.',
    processingTime: '2–4 weeks',
    renewal: 'Student visas are usually granted for the study duration and can be renewed at the Directorate General of Migration in Bujumbura.',
    requirements: [
      { title: 'Valid Passport', detail: 'Valid for at least 6 months beyond the stay.' },
      { title: 'Admission Letter', detail: 'From a recognised Burundian higher education institution.' },
      { title: 'Proof of Funds', detail: 'Evidence of financial capacity for the study period.' },
      { title: 'Health Certificate', detail: 'Recent medical certificate where requested.' },
    ],
    documents: [
      { name: 'Passport copy', detail: 'Colour copy of the passport biodata page.' },
      { name: 'Admission letter', detail: 'From the Burundian institution.' },
      { name: 'Passport photos', detail: 'Three recent photos.' },
      { name: 'Financial proof', detail: 'Bank statement or sponsorship letter.' },
      { name: 'Application letter', detail: 'Written request addressed to the immigration authority.' },
    ],
    fees: [
      { category: 'Student Visa', amount: 'USD 40–60', note: 'Varies by embassy and duration.' },
      { category: 'Renewal', amount: 'USD 30', note: 'Per renewal period.' },
    ],
    steps: [
      { title: 'Receive admission', detail: 'Secure admission at a Burundian university.' },
      { title: 'Prepare documents', detail: 'Assemble passport, admission letter, photos and funds proof.' },
      { title: 'Apply at embassy', detail: 'Submit the application at the nearest Burundian embassy.' },
      { title: 'Receive the visa', detail: 'Collect the approved visa and travel.' },
      { title: 'Register on arrival', detail: 'Report to immigration and register with your institution.' },
    ],
    links: [
      { label: 'Burundi Migration Directorate', url: 'https://www.immigration.gov.bi', description: 'Official immigration services information.' },
    ],
    immigrationContacts: [
      { name: 'Directorate General of Migration – Bujumbura', detail: 'Avenue du 28 Novembre, Bujumbura · +257 22 22 40 11' },
      { name: 'Melchior Ndadaye Intl Airport', detail: 'Immigration Desk, Bujumbura' },
    ],
    embassies: [
      { city: 'Bujumbura', address: 'Migration HQ, Bujumbura', phone: '+257 22 22 40 11' },
      { city: 'Kampala', address: 'Burundi Embassy, Kampala, Uganda' },
    ],
    residencePermit: {
      summary: 'Student visas serve as residence authorisation for the study period and may be renewed in Bujumbura.',
      steps: [
        'Obtain a student visa at a Burundian embassy before travel',
        'Register with immigration after arrival',
        'Report to the Directorate General of Migration for any extension',
        'Renew before your visa expires',
      ],
      cost: 'USD 40–60',
    },
    immigrationRules: [
      'Apply for your student visa at a Burundian embassy in advance.',
      'Register with immigration shortly after arrival.',
      'Extensions are granted by the immigration authority for valid study reasons.',
      'Carry your passport and visa at all times.',
      'Report address changes to the migration directorate.',
    ],
    faq: [
      { q: 'Should I apply before travelling?', a: 'Yes, apply at a Burundian embassy in advance to avoid delays at the border.' },
      { q: 'Can the visa be extended?', a: 'Extensions may be granted by the immigration authority for valid study reasons.' },
    ],
  },
  {
    slug: 'south-sudan',
    name: 'S. Sudan',
    icon: 'explore',
    visaRequired: true,
    visaName: 'Student Visa',
    summary:
      'International students require a student visa from the South Sudan Nationality, Passport and Immigration Directorate, usually arranged before arrival.',
    processingTime: '2–6 weeks',
    renewal: 'Visa renewals are processed by the immigration directorate in Juba; students should apply before their visa expires.',
    requirements: [
      { title: 'Valid Passport', detail: 'Valid for at least 6 months.' },
      { title: 'Admission Letter', detail: 'From a South Sudanese university.' },
      { title: 'Proof of Funds', detail: 'Evidence of tuition and living support.' },
      { title: 'Sponsor / Referee', detail: 'A local sponsor may be required by immigration.' },
    ],
    documents: [
      { name: 'Passport copy', detail: 'Colour copy of the passport biodata page.' },
      { name: 'Admission letter', detail: 'From the South Sudanese institution.' },
      { name: 'Passport photos', detail: 'Four recent photos.' },
      { name: 'Financial proof', detail: 'Bank statement or sponsorship letter.' },
      { name: 'Visa application form', detail: 'Completed application from the embassy or immigration office.' },
    ],
    fees: [
      { category: 'Student Visa', amount: 'USD 100–150', note: 'Approximate; confirm at the embassy.' },
      { category: 'Extension', amount: 'USD 50', note: 'Per extension period.' },
    ],
    steps: [
      { title: 'Secure admission', detail: 'Gain admission at a South Sudanese university.' },
      { title: 'Apply at embassy', detail: 'Submit your visa application at a South Sudanese mission.' },
      { title: 'Provide documents', detail: 'Submit all required paperwork and photos.' },
      { title: 'Receive approval', detail: 'Collect your visa and arrange travel.' },
      { title: 'Register in Juba', detail: 'Report to immigration in Juba after arrival.' },
    ],
    links: [
      { label: 'South Sudan Immigration', url: 'https://www.immigrationsouthsudan.org', description: 'Official immigration information.' },
    ],
    immigrationContacts: [
      { name: 'Nationality, Passport & Immigration – Juba', detail: 'Juba, South Sudan · +211 955 000 111' },
      { name: 'Juba International Airport', detail: 'Immigration Desk, Juba' },
    ],
    embassies: [
      { city: 'Juba', address: 'Immigration Directorate, Juba', phone: '+211 955 000 111' },
      { city: 'Kampala', address: 'South Sudan Embassy, Kampala, Uganda' },
    ],
    residencePermit: {
      summary: 'Student visas are arranged before arrival; residence registration is completed through immigration in Juba.',
      steps: [
        'Obtain a student visa at a South Sudanese embassy',
        'Arrive and report to immigration in Juba',
        'Register your residence with the immigration directorate',
        'Renew before your visa expires',
      ],
      cost: 'USD 100–150',
    },
    immigrationRules: [
      'A local sponsor or referee may be required by immigration.',
      'Register in Juba shortly after arrival.',
      'Visa extensions are processed by the immigration directorate in Juba.',
      'Your university usually assists with the residence permit process.',
      'Carry your passport and visa documents at all times.',
    ],
    faq: [
      { q: 'Do I need a local sponsor?', a: 'Immigration may request a sponsor or referee based in South Sudan.' },
      { q: 'Can I extend my visa in Juba?', a: 'Extensions are possible through the immigration directorate in Juba.' },
    ],
  },
  {
    slug: 'dr-congo',
    name: 'DR Congo',
    icon: 'forest',
    visaRequired: true,
    visaName: 'Student Visa',
    summary:
      'Students require a long-stay visa from the DRC Directorate General of Migration (DGM), obtained before travel through a DRC diplomatic mission.',
    processingTime: '3–8 weeks',
    renewal: 'Long-stay visas are renewed at the DGM offices in Kinshasa; start the renewal process well before expiry.',
    requirements: [
      { title: 'Valid Passport', detail: 'Valid for at least 6 months beyond the stay.' },
      { title: 'Admission Letter', detail: 'From a DRC higher education institution.' },
      { title: 'Proof of Funds', detail: 'Bank statement or sponsorship proof.' },
      { title: 'Police Clearance', detail: 'Certificate of good conduct from your home country.' },
    ],
    documents: [
      { name: 'Passport copy', detail: 'Colour copy of the passport biodata page.' },
      { name: 'Admission letter', detail: 'From the DRC institution.' },
      { name: 'Passport photos', detail: 'Four recent photos.' },
      { name: 'Financial proof', detail: 'Latest bank statements or a sponsorship letter.' },
      { name: 'Police clearance', detail: 'Certificate of good conduct where required.' },
    ],
    fees: [
      { category: 'Long-stay Student Visa', amount: 'USD 100–200', note: 'Varies by nationality and duration.' },
      { category: 'Renewal', amount: 'USD 50–100', note: 'At DGM offices in Kinshasa.' },
    ],
    steps: [
      { title: 'Secure admission', detail: 'Receive admission at a DRC university.' },
      { title: 'Apply at DRC embassy', detail: 'Submit the visa application at a DRC diplomatic mission.' },
      { title: 'Submit documents', detail: 'Provide passport, admission letter, funds and clearance.' },
      { title: 'Await approval', detail: 'Processing can take several weeks.' },
      { title: 'Register with DGM', detail: 'Register with the DGM within the required window after arrival.' },
    ],
    links: [
      { label: 'DRC Migration (DGM)', url: 'https://www.dgm.cd', description: 'Official immigration and visa information.' },
    ],
    immigrationContacts: [
      { name: 'DGM – Kinshasa', detail: 'Kinshasa/Gombe, DR Congo · +243 99 700 0000' },
      { name: "N'djili Intl Airport", detail: 'Immigration Desk, Kinshasa' },
    ],
    embassies: [
      { city: 'Kinshasa', address: 'DGM HQ, Gombe, Kinshasa', phone: '+243 99 700 0000' },
      { city: 'Kampala', address: 'DRC Embassy, Kampala, Uganda' },
    ],
    residencePermit: {
      summary: 'Long-stay student visas must be registered with the DGM (Direction Générale de Migration) after arrival.',
      steps: [
        'Obtain a long-stay student visa at a DRC mission',
        'Arrive and register with the DGM within the required window',
        'Provide passport, admission letter and clearance documents',
        'Renew the visa at DGM offices in Kinshasa',
      ],
      cost: 'USD 100–200',
    },
    immigrationRules: [
      'Register with the DGM within the required window after arrival.',
      'A police clearance certificate is often required.',
      'Start renewals 30–60 days before expiry at DGM offices in Kinshasa.',
      'Apply 8–10 weeks before departure due to lengthy processing.',
      'Carry your passport and visa at all times.',
    ],
    faq: [
      { q: 'Do I need a police clearance?', a: 'A certificate of good conduct is often required for long-stay visas.' },
      { q: 'When should I start my application?', a: 'Apply 8–10 weeks before departure due to lengthy processing.' },
    ],
  },
  {
    slug: 'ethiopia',
    name: 'Ethiopia',
    icon: 'temple_buddhist',
    visaRequired: true,
    visaName: 'Student Visa',
    summary:
      'International students require a student visa from the Ethiopian Immigration & Nationality Service, obtained through an Ethiopian embassy before travel.',
    processingTime: '2–5 weeks',
    renewal: 'Student visas may be renewed at the Immigration & Nationality Service in Addis Ababa for the duration of the study programme.',
    requirements: [
      { title: 'Valid Passport', detail: 'Valid for at least 6 months.' },
      { title: 'Admission Letter', detail: 'From an accredited Ethiopian university.' },
      { title: 'Proof of Funds', detail: 'Evidence of funding for tuition and living expenses.' },
      { title: 'Letter of Recommendation', detail: 'From the sponsoring university or organisation where applicable.' },
    ],
    documents: [
      { name: 'Passport copy', detail: 'Colour copy of the passport biodata page.' },
      { name: 'Admission letter', detail: 'From the Ethiopian institution.' },
      { name: 'Passport photos', detail: 'Two recent photos.' },
      { name: 'Financial proof', detail: 'Bank statement or sponsorship letter.' },
      { name: 'Visa application form', detail: 'Completed form from the Ethiopian embassy.' },
    ],
    fees: [
      { category: 'Student Visa', amount: 'USD 50–80', note: 'Approximate; confirm at the embassy.' },
      { category: 'Renewal', amount: 'ETB 500+', note: 'At immigration offices in Addis Ababa.' },
    ],
    steps: [
      { title: 'Secure admission', detail: 'Receive admission at an Ethiopian university.' },
      { title: 'Prepare documents', detail: 'Gather passport, admission letter, funds and photos.' },
      { title: 'Apply at embassy', detail: 'Submit the application at an Ethiopian diplomatic mission.' },
      { title: 'Receive the visa', detail: 'Collect the approved visa and make travel plans.' },
      { title: 'Register on arrival', detail: 'Register with immigration in Addis Ababa within the required period.' },
    ],
    links: [
      { label: 'Ethiopia Immigration & Nationality Service', url: 'https://www.immigration.gov.et', description: 'Official immigration and visa information.' },
    ],
    immigrationContacts: [
      { name: 'Immigration & Nationality Service – Addis Ababa', detail: 'Addis Ababa, Ethiopia · +251 11 551 3200' },
      { name: 'Bole International Airport', detail: 'Immigration Desk, Addis Ababa' },
    ],
    embassies: [
      { city: 'Addis Ababa', address: 'Immigration & Nationality Service, Addis Ababa', phone: '+251 11 551 3200' },
      { city: 'Kampala', address: 'Ethiopian Embassy, Kampala, Uganda' },
    ],
    residencePermit: {
      summary: 'Students register their residence at the Immigration & Nationality Service in Addis Ababa after arrival.',
      steps: [
        'Obtain a student visa at an Ethiopian embassy',
        'Arrive and register with the Immigration & Nationality Service',
        'Submit your admission letter and passport',
        'Renew at immigration offices in Addis Ababa',
      ],
      cost: 'USD 50–80',
    },
    immigrationRules: [
      'Student visas should be arranged in advance; on-arrival options are limited.',
      'Register with immigration in Addis Ababa within the required period.',
      'Renewals are handled by immigration offices in Addis Ababa.',
      'Carry your passport and visa at all times.',
      'Notify immigration of any change of institution.',
    ],
    faq: [
      { q: 'Is on-arrival visa available for students?', a: 'Student visas should be arranged in advance; on-arrival options are limited.' },
      { q: 'Can I renew locally?', a: 'Yes, renewals are handled by immigration offices in Addis Ababa.' },
    ],
  },
  {
    slug: 'somalia',
    name: 'Somalia',
    icon: 'sailing',
    visaRequired: true,
    visaName: 'Student Visa',
    summary:
      'International students require a student visa from the Somali Immigration and Border Control, normally obtained through a Somali embassy or mission abroad.',
    processingTime: '2–6 weeks',
    renewal: 'Visa extensions are handled by the Somali immigration authority; contact the Ministry of Interior for renewal guidance.',
    requirements: [
      { title: 'Valid Passport', detail: 'Valid for at least 6 months.' },
      { title: 'Admission Letter', detail: 'From a recognised Somali higher education institution.' },
      { title: 'Proof of Funds', detail: 'Evidence of financial support for the study period.' },
      { title: 'Local Contact', detail: 'Details of a sponsor or host in Somalia.' },
    ],
    documents: [
      { name: 'Passport copy', detail: 'Colour copy of the passport biodata page.' },
      { name: 'Admission letter', detail: 'From the Somali institution.' },
      { name: 'Passport photos', detail: 'Three recent photos.' },
      { name: 'Financial proof', detail: 'Bank statement or sponsorship letter.' },
      { name: 'Sponsor details', detail: 'Information about a host or sponsor in Somalia.' },
    ],
    fees: [
      { category: 'Student Visa', amount: 'USD 50–100', note: 'Approximate; confirm at the embassy.' },
    ],
    steps: [
      { title: 'Secure admission', detail: 'Receive admission at a Somali university.' },
      { title: 'Apply at embassy', detail: 'Submit the visa application at a Somali mission abroad.' },
      { title: 'Provide documents', detail: 'Submit passport, admission letter, funds and sponsor details.' },
      { title: 'Receive approval', detail: 'Collect your visa and arrange travel.' },
      { title: 'Register on arrival', detail: 'Report to immigration upon arrival.' },
    ],
    links: [
      { label: 'Somalia Immigration', url: 'https://immigration.gov.so', description: 'Official immigration information.' },
    ],
    immigrationContacts: [
      { name: 'Immigration & Border Control – Mogadishu', detail: 'Mogadishu, Somalia · +252 61 555 0100' },
      { name: 'Aden Adde International Airport', detail: 'Immigration Desk, Mogadishu' },
    ],
    embassies: [
      { city: 'Mogadishu', address: 'Immigration HQ, Mogadishu', phone: '+252 61 555 0100' },
      { city: 'Kampala', address: 'Somalia Embassy, Kampala, Uganda' },
    ],
    residencePermit: {
      summary: 'Visa and residence registration are handled through the Somali immigration authority in Mogadishu.',
      steps: [
        'Obtain a student visa at a Somali embassy',
        'Arrive and report to immigration',
        'Provide sponsor details and admission letter',
        'Complete registration in Mogadishu',
      ],
      cost: 'USD 50–100',
    },
    immigrationRules: [
      'Immigration often requests details of a host or sponsor in the country.',
      'Report to immigration shortly after arrival.',
      'Contact the immigration authority before your visa expires for renewal.',
      'Carry your passport and visa documents at all times.',
      'Confirm the latest rules with the Somali embassy before travelling.',
    ],
    faq: [
      { q: 'Do I need a sponsor in Somalia?', a: 'Immigration often requests details of a host or sponsor in the country.' },
      { q: 'How do I renew my visa?', a: 'Contact the Somali immigration authority before your visa expires.' },
    ],
  },
];

export function getVisaCountry(slug: string): VisaCountry | undefined {
  const key = slug.trim().toLowerCase()
  return visaCountries.find((v) => v.slug.toLowerCase() === key || v.name.toLowerCase() === key)
}

export const visaFaqs: { q: string; a: string }[] = [
  {
    q: 'What is the difference between a visa and a residence permit?',
    a: 'A visa grants entry into a country, while a residence permit allows you to stay legally for an extended period (e.g., your study duration). Some countries require both.',
  },
  {
    q: 'When should I apply for my student visa?',
    a: 'Start 8–12 weeks before your programme begins. Processing can take anywhere from a few days (Rwanda) to eight weeks (DR Congo), and delays are common.',
  },
  {
    q: 'Can I work while studying abroad?',
    a: 'Rules vary by country. Some allow limited part-time work with permission, while others restrict it entirely. Always check the terms printed on your visa or permit.',
  },
  {
    q: 'What if my visa is refused?',
    a: 'You can usually appeal or reapply with corrected documents. The most common reasons for refusal are incomplete paperwork, insufficient funds, or a weak admission letter.',
  },
  {
    q: 'Do I need travel insurance for a student visa?',
    a: 'Many East African countries request proof of valid health or travel insurance. Even where not mandatory, it is strongly recommended.',
  },
  {
    q: 'Can my family join me on a student visa?',
    a: 'Dependants generally require separate applications. Some countries allow spouses to apply for a dependant visa; check with the embassy.',
  },
];

export const applicationGuide: { title: string; detail: string; icon: string }[] = [
  {
    title: 'Check your eligibility',
    detail: 'Confirm you meet the academic, financial and passport requirements for the country where you will study.',
    icon: 'verified_user',
  },
  {
    title: 'Secure admission first',
    detail: 'Most student visas require a formal admission letter. Apply to universities well before your intended intake.',
    icon: 'school',
  },
  {
    title: 'Gather your documents',
    detail: 'Prepare your passport, photographs, financial proof, admission letter and any country-specific certificates.',
    icon: 'folder_open',
  },
  {
    title: 'Submit the application',
    detail: 'Apply online or at the embassy, pay the fee, and keep copies of everything you submit.',
    icon: 'how_to_reg',
  },
  {
    title: 'Track and collect',
    detail: 'Monitor processing times, respond to any requests, and collect your visa before you travel.',
    icon: 'schedule',
  },
  {
    title: 'Plan your arrival',
    detail: 'Book accommodation, register with your university, and complete immigration formalities shortly after arrival.',
    icon: 'flight_takeoff',
  },
];
