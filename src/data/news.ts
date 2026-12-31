export type NewsCategory = 'Education' | 'Scholarships' | 'Immigration' | 'University'

export interface NewsArticle {
  id: string
  title: string
  excerpt: string
  category: NewsCategory
  date: string
  author: string
  source: string
  image: string
  content: string[]
  featured?: boolean
}

export const newsCategories: Record<
  NewsCategory,
  { label: string; short: string; icon: string; tone: string }
> = {
  Education: {
    label: 'Education News',
    short: 'Education',
    icon: 'menu_book',
    tone: '#D4A853',
  },
  Scholarships: {
    label: 'Scholarship Announcements',
    short: 'Scholarships',
    icon: 'workspace_premium',
    tone: '#0f766e',
  },
  Immigration: {
    label: 'Immigration Updates',
    short: 'Immigration',
    icon: 'badge',
    tone: '#3a5f94',
  },
  University: {
    label: 'University Announcements',
    short: 'Universities',
    icon: 'school',
    tone: '#7a4da0',
  },
}

export const news: NewsArticle[] = [
  {
    id: 'east-africa-digital-skills-boom',
    title: "East Africa's Digital Skills Boom Is Reshaping University Curricula",
    excerpt:
      'From Nairobi to Dar es Salaam, universities are overhauling courses to meet surging demand for software, data and AI talent.',
    category: 'Education',
    date: 'Aug 6, 2026',
    author: 'Amara Ochieng',
    source: 'East African Universities Editorial',
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=1200',
    featured: true,
    content: [
      'Across East Africa, a quiet revolution is taking place inside lecture halls. Universities from Nairobi to Dar es Salaam are racing to redesign their programmes as employers struggle to fill thousands of software, data and artificial intelligence roles each year.',
      'Latest figures from regional industry bodies show tech vacancies grew by more than 40 percent year-on-year, yet universities currently produce a fraction of the graduates needed. In response, institutions such as Strathmore University, the University of Dar es Salaam and Makerere have introduced new degree tracks in AI, cybersecurity and data science.',
      '"The days of a static three-year syllabus are over," says a senior academic who helped redesign one university\'s computer science curriculum. "Employers now expect students to graduate with portfolios, internships and real project experience, not just grades."',
      'The shift is also being felt at the qualification level. Several universities have partnered with industry to offer stackable certificates and micro-credentials, allowing students to build skills in demand before completing their full degree.',
      'For students, the message is clear: skills are the new currency. Prospective applicants can compare the latest programmes across the region using the East African Universities platform, where curriculum focus areas and employment outcomes are listed for every university.',
    ],
  },
  {
    id: 'regional-credit-transfer-framework',
    title: 'New Regional Framework Lets Students Transfer Credits Across East Africa',
    excerpt:
      'A harmonised credit system agreed by five countries will make it easier to move between universities without losing progress.',
    category: 'Education',
    date: 'Aug 3, 2026',
    author: 'Daniel Rutayisire',
    source: 'East African Universities Editorial',
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=1200',
    content: [
      'Students studying anywhere in East Africa may soon be able to transfer their academic credits to another regional university without starting over. A harmonised credit transfer framework has been agreed by the education commissions of Kenya, Tanzania, Uganda, Rwanda and Burundi.',
      'Under the framework, a standard academic year and workload definition will be adopted region-wide. Courses completed at an accredited university will be recognised by partner institutions, provided the content and contact hours meet a common threshold.',
      'Education officials describe the agreement as a major step towards a genuine regional academic market. "A student should not lose two years of work because they moved to Dar es Salaam for a job, or to Kigali for family reasons," one commissioner said at the signing.',
      'The framework will be piloted in business, engineering and health sciences before expanding to all disciplines. Universities are expected to publish transfer-credit tables on their websites within the next two semesters.',
      'Students considering a cross-border move can research recognition policies and admission equivalents on university profiles before applying.',
    ],
  },
  {
    id: 'blended-learning-standard-region',
    title: 'Blended Learning Is Set to Become the Standard Across the Region',
    excerpt:
      'Hybrid models that mix online lectures with in-person labs are being written into university policy from 2027.',
    category: 'Education',
    date: 'Jul 28, 2026',
    author: 'Nia Kiprop',
    source: 'East African Universities Editorial',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=1200',
    content: [
      'After years of experimentation, blended learning is moving from emergency response to standard practice. Universities across East Africa are codifying hybrid teaching — a mix of recorded lectures, live online tutorials and in-person practical sessions — into formal academic policy.',
      'The approach has proved especially valuable for students balancing work, family or long commutes. Where campuses once assumed attendance was physical, new policies set clear expectations for both online participation and mandatory on-campus sessions.',
      'Proponents argue that blended models improve access without sacrificing quality. Practical disciplines, including medicine, nursing and engineering, will retain the bulk of their training in person, while theory-heavy courses lean on digital delivery.',
      'Institutions are investing heavily in the infrastructure to support the shift — faster campus networks, media studios and faculty training in instructional design. Several universities have also opened dedicated e-learning support centres for students.',
      'For applicants, the practical implication is greater flexibility in how and where they study. Programme pages now list the share of online versus on-campus learning for each course.',
    ],
  },
  {
    id: 'mastercard-foundation-makerere-2027',
    title: 'Mastercard Foundation Opens 2027 Scholarships at Makerere',
    excerpt:
      'Fully-funded places are available for academically talented young Africans facing financial barriers.',
    category: 'Scholarships',
    date: 'Aug 5, 2026',
    author: 'Amara Ochieng',
    source: 'East African Universities Editorial',
    image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80&w=1200',
    content: [
      'The Mastercard Foundation has announced a new cohort of fully-funded scholarships at Makerere University for the 2027 academic year, targeting academically talented young people who face significant financial barriers to higher education.',
      'Successful applicants will receive tuition, accommodation, stipends and comprehensive mentorship throughout their studies. The programme places a strong emphasis on leadership, entrepreneurship and giving back to communities.',
      'Eligibility criteria include strong academic records at secondary level, demonstrated financial need, and a clear vision for contributing to Africa\'s development. Candidates from underserved regions and disadvantaged backgrounds are especially encouraged to apply.',
      'The application window runs through early October. Officials advise applicants to prepare transcripts, personal statements and recommendation letters well in advance, as selection is competitive.',
      'Students can find the full eligibility requirements and application checklist on the scholarship listing, alongside deadline reminders so applications are never missed.',
    ],
  },
  {
    id: 'african-union-continental-study-fund',
    title: 'African Union Launches Continental Study Fund for 2027',
    excerpt:
      'A new pan-African fund will co-finance degrees in critical sectors for students across the continent.',
    category: 'Scholarships',
    date: 'Jul 30, 2026',
    author: 'Daniel Rutayisire',
    source: 'East African Universities Editorial',
    image: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&q=80&w=1200',
    content: [
      'The African Union has unveiled a continental study fund that will co-finance undergraduate and postgraduate degrees in critical fields, from agriculture and energy to health and digital technology, beginning with the 2027 intake.',
      'The fund is designed to expand access where existing national schemes fall short. It will cover a portion of tuition for selected students, with the balance shared by the host university and, where available, national governments.',
      'Priority will be given to applicants pursuing programmes linked to the AU\'s continental development agenda, including food security, renewable energy, public health and digital infrastructure.',
      'Applications are expected to open in September through national coordination points. Selection committees in each member state will nominate candidates to the continental body for final allocation.',
      'Because the fund spans borders, students can apply for placements at accredited universities across the continent and compare co-funding levels before committing to a programme.',
    ],
  },
  {
    id: 'university-of-rwanda-bursary-deadline',
    title: 'University of Rwanda Extends Government Bursary Deadline',
    excerpt:
      'Students have until the end of September to apply for tuition support under the national scheme.',
    category: 'Scholarships',
    date: 'Jul 25, 2026',
    author: 'Nia Kiprop',
    source: 'East African Universities Editorial',
    image: 'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&q=80&w=1200',
    content: [
      'The University of Rwanda has extended the application deadline for its government-backed tuition bursary scheme, giving students an additional month to apply.',
      'The scheme covers tuition costs for eligible students across priority fields, including science, technology, engineering and mathematics, as well as education and nursing. Means-testing determines the level of support awarded.',
      'Officials said the extension responds to demand from students who had difficulty gathering documentation during the busy admissions season.',
      'Applicants are reminded to submit certified academic records, proof of income and a letter of motivation. Incomplete submissions will not be considered.',
      'Students tracking deadlines for this and other schemes can use deadline alerts on each scholarship listing to stay ahead of cut-off dates.',
    ],
  },
  {
    id: 'kenya-eases-study-visa-eac',
    title: 'Kenya Eases Study Visa Rules for East African Community Students',
    excerpt:
      'New measures shorten processing times and cut fees for regional students seeking to study in Kenya.',
    category: 'Immigration',
    date: 'Aug 4, 2026',
    author: 'Sefu Mkenda',
    source: 'East African Universities Editorial',
    image: 'https://images.unsplash.com/photo-1571260899304-425eee4c7efc?auto=format&fit=crop&q=80&w=1200',
    content: [
      'Kenya has announced streamlined study visa procedures for East African Community nationals, a move expected to accelerate the flow of regional students into Kenyan universities.',
      'Under the new rules, processing times for study permits will be cut significantly and application fees reduced for students from EAC member states. Simplified documentation requirements are also being introduced.',
      'Immigration authorities say the changes aim to position Kenya as the region\'s higher-education hub while honouring free movement commitments under the EAC protocol.',
      'Students are advised to begin applications early in the admissions cycle, as permits remain tied to confirmed university places and proof of sufficient funds for living costs.',
      'Up-to-date visa guidance, including required documents and fee schedules for each destination country, is maintained in the visa guide.',
    ],
  },
  {
    id: 'tanzania-online-study-permit-portal',
    title: 'Tanzania Launches Online Study Permit Portal',
    excerpt:
      'International students can now apply, track and pay for study permits entirely online.',
    category: 'Immigration',
    date: 'Jul 31, 2026',
    author: 'Sefu Mkenda',
    source: 'East African Universities Editorial',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1200',
    content: [
      'Tanzania has launched a fully online study permit portal, removing the need for international students to visit offices in person for most steps of the application process.',
      'The portal allows applicants to submit documents, pay fees and track the status of their permit from anywhere in the world. Decisions are communicated directly through the platform.',
      'Immigration officials describe the system as part of a wider digital modernisation drive. Manual submission will remain available for applicants who require assistance.',
      'Students holding conditional offers can begin their permit applications as soon as they receive their admission letters, since permits are processed against confirmed places.',
      'Country-specific guidance on processing timelines and required supporting documents is available in the visa section for every destination.',
    ],
  },
  {
    id: 'uganda-post-study-work-window',
    title: 'Uganda Extends Post-Study Work Window for Graduates',
    excerpt:
      'International graduates will be allowed to stay and work in Uganda for an extended period after completing their studies.',
    category: 'Immigration',
    date: 'Jul 22, 2026',
    author: 'Sefu Mkenda',
    source: 'East African Universities Editorial',
    image: 'https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&q=80&w=1200',
    content: [
      'Uganda has extended its post-study work window for international graduates, allowing students who complete accredited programmes to remain in the country and work for an extended period.',
      'The measure is intended to retain skilled graduates in the local economy and is expected to make Ugandan universities more attractive to international applicants.',
      'Graduates must secure a job offer in a recognised field and register with the relevant authorities to benefit from the extended window. Transitional arrangements apply for those graduating in the current academic year.',
      'Education and labour officials say the policy aligns Uganda with a broader regional push to keep talent in East Africa rather than losing it abroad.',
      'Graduates weighing work options after study can compare post-study work policies for each country in the visa guide.',
    ],
  },
  {
    id: 'strathmore-ai-innovation-centre',
    title: 'Strathmore Opens New Innovation and AI Research Centre',
    excerpt:
      'A dedicated facility will house AI research, start-ups and industry partnerships under one roof.',
    category: 'University',
    date: 'Aug 2, 2026',
    author: 'Amara Ochieng',
    source: 'East African Universities Editorial',
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&q=80&w=1200',
    content: [
      'Strathmore University has officially opened a new Innovation and AI Research Centre, consolidating its artificial intelligence research, student start-ups and industry partnerships under one roof.',
      'The centre houses state-of-the-art computing labs, collaborative workspaces for student ventures and dedicated floors for applied research in machine learning, health tech and financial technology.',
      'University leadership said the facility will serve as a bridge between academia and industry, with resident companies providing mentorship, internships and real-world problem sets for students.',
      'The centre will run an annual accelerator programme, selecting early-stage student projects for funding and incubation. It also opens its research facilities to partner universities across the region.',
      'Students interested in computing and innovation can review the centre\'s programmes on Strathmore\'s university profile.',
    ],
  },
  {
    id: 'udsm-new-intake-dates',
    title: 'UDSM Announces 2026/27 Intake Dates and Deadlines',
    excerpt:
      'The University of Dar es Salaam has published key dates for its next academic year, including application windows and entrance exam slots.',
    category: 'University',
    date: 'Jul 29, 2026',
    author: 'Nia Kiprop',
    source: 'East African Universities Editorial',
    image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&q=80&w=1200',
    content: [
      'The University of Dar es Salaam has published the official dates for its 2026/27 academic year, giving applicants a clear timeline for applications, entrance examinations and registration.',
      'Applications open in September, with priority consideration for early submissions. Entrance examinations for competitive programmes will be held in November, and first-year orientation is scheduled for February.',
      'The university encourages applicants to check specific deadlines by faculty, as science, engineering and business programmes follow different calendars.',
      'Officials also confirmed that online application and document submission systems will be available throughout the window, with on-campus support offered during peak periods.',
      'Applicants can set deadline reminders and track requirements for UDSM and other institutions on their East African Universities account.',
    ],
  },
  {
    id: 'makerere-cyber-security-admissions',
    title: 'Makerere Institute for Cyber Security Opens Admissions',
    excerpt:
      'Applications are now open for diploma and degree programmes in cyber security and digital forensics.',
    category: 'University',
    date: 'Jul 20, 2026',
    author: 'Daniel Rutayisire',
    source: 'East African Universities Editorial',
    image: 'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?auto=format&fit=crop&q=80&w=1200',
    content: [
      'Makerere University has opened admissions for its Institute for Cyber Security, offering diploma, undergraduate and professional programmes in cyber security, digital forensics and information assurance.',
      'The institute was established in response to the region\'s acute shortage of cyber security professionals, a gap identified in multiple government and industry assessments.',
      'Programmes combine academic training with hands-on lab work and placements in partner organisations. Short professional courses are also available for working professionals seeking to upskill.',
      'Admission requirements vary by programme level, with undergraduate applicants expected to meet standard university entry qualifications plus a mathematics background.',
      'Full programme details and entry requirements are listed on the university profile for Makerere.',
    ],
  },
]

export function getNewsById(id: string): NewsArticle | undefined {
  return news.find((a) => a.id === id)
}

export function getNewsByCategory(category: NewsCategory): NewsArticle[] {
  return news.filter((a) => a.category === category)
}
