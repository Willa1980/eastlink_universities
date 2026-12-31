export interface AiMessage {
  id: string
  text: string
  sender: 'user' | 'assistant'
  timestamp: string
}

export interface StudentPeer {
  id: string
  name: string
  university: string
  program: string
  year: string
  initials: string
  online: boolean
  lastSeen: string
  interests: string[]
}

export interface PeerMessage {
  id: string
  text: string
  sender: 'user' | 'peer'
  timestamp: string
}

export interface AiRule {
  match: RegExp
  reply: string
}

export const aiRules: AiRule[] = [
  {
    match: /scholarship|financial aid|funding|fee|tuition|afford/i,
    reply:
      'Scholarships come in several forms across the region: university merit awards (often 20–50% tuition), government bursaries, and international schemes like the Mastercard Foundation Scholars Program. Your dashboard has a Scholarship Finder where you can filter by funding type, country and deadline. Want me to point you to the top fully-funded options?',
  },
  {
    match: /requirement|entry|qualif|grade|kcse|acsee|igcse|sat/i,
    reply:
      'Entry requirements vary by country and programme. As a rule of thumb: a strong pass in your national exams (e.g. KCSE C+ or the equivalent) plus subject-specific minimums for competitive courses. Use the Admission Checker — pick a country, university and course, and I will show you the exact grades, subjects and certificates needed.',
  },
  {
    match: /deadline|intake|when.*(apply|open|close)|apply.*(when|by)/i,
    reply:
      'Most East African universities run September and January intakes. Application windows typically open 6–9 months before the intake, with early-admission and rolling deadlines depending on the university. The best way to stay ahead is to set deadline reminders from the Apply page or dashboard.',
  },
  {
    match: /visa|study permit|immigration|travel document/i,
    reply:
      'Study visa rules differ by destination. The Visa Guide has country-specific pages covering required documents, fees, processing times and post-study work policies — including the latest regional changes. Which country are you planning to study in?',
  },
  {
    match: /which university|best university|top university|recommend|suggest.*universit/i,
    reply:
      'The right university depends on your field, budget and preferred country. Compare up to three universities side by side using the Compare tool, and use Discover to filter by programme, country and tuition. If you tell me your field of study and country, I can shortlist some strong options for you.',
  },
  {
    match: /program|course|degree|bachelor|master|phd|what.*study|what.*take/i,
    reply:
      'East African universities offer strong programmes across engineering, computer science, medicine, business, law, nursing and agriculture. Discover lets you filter by programme type, and every university profile lists its popular degrees with tuition and entry criteria. What field are you most interested in?',
  },
  {
    match: /accommodat|hostel|housing|stay|where.*live/i,
    reply:
      'Universities offer on-campus hostels as well as verified private housing nearby. The Accommodation section lists rooms and apartments by city with prices and distance from campus, so you can compare before you arrive.',
  },
  {
    match: /cost|expensive|budget|how much|price|tuition/i,
    reply:
      'Tuition varies widely by country and faculty. Every university profile shows indicative tuition in USD per year, and the Compare tool helps you weigh cost alongside rankings and location. Living costs are typically manageable on a student budget, and many institutions offer work-study or bursaries.',
  },
  {
    match: /document|transcript|certificate|papers|reference letter/i,
    reply:
      'Common requirements include academic transcripts, national exam results, a copy of your ID or passport and reference letters. The dashboard has a secure document vault that attaches your documents to every application automatically — upload them once and apply anywhere.',
  },
  {
    match: /student visa|post-study|work after|graduate.*job|career|employment/i,
    reply:
      'Career outcomes are strong for graduates in the region, and several countries now offer post-study work windows after graduation. The Visa Guide covers each country\'s post-study policy. I can also connect you with alumni stories from your shortlisted universities.',
  },
  {
    match: /online|apply online|how do i apply|application process|steps/i,
    reply:
      'Applying is straightforward: create your profile once in the dashboard, upload your documents, then submit applications directly from the Apply page. You can track every application\'s status in real time, from Submitted all the way to Accepted.',
  },
  {
    match: /hi|hello|hey|good (morning|afternoon|evening)/i,
    reply:
      'Hello! I am your East African Universities study assistant. I can help with scholarships, entry requirements, visas, accommodation, costs and picking the right university. What would you like to explore today?',
  },
]

export const aiFallbacks = [
  'That is a great question. I would recommend checking the university profile for verified programme details, or use the Admission Checker to see entry requirements for your course.',
  'Let me help you with that. Could you tell me a bit more — are you asking about admissions, funding, or student life?',
  'I want to make sure you get accurate information. The best places to look are the Discover tool for universities and the Visa Guide for travel rules. Is there a specific country or course in mind?',
]

export const aiQuickPrompts = [
  { label: 'Find scholarships', prompt: 'Which scholarships can I apply for in East Africa?' },
  { label: 'Entry requirements', prompt: 'What grades do I need for engineering?' },
  { label: 'Study visas', prompt: 'How do I apply for a student visa?' },
  { label: 'Programs & degrees', prompt: 'What programmes are popular in East Africa?' },
  { label: 'Costs & tuition', prompt: 'How much does university cost per year?' },
  { label: 'Where to live', prompt: 'How do I find student accommodation?' },
]

export const aiWelcome: AiMessage = {
  id: 'ai-welcome',
  sender: 'assistant',
  text: 'Hi there, I am your East African Universities study assistant. Ask me about scholarships, entry requirements, visas, programmes or universities across East Africa — or tap a suggestion below to get started.',
  timestamp: 'now',
}

export const studentPeers: StudentPeer[] = [
  {
    id: 'aisha-kenya',
    name: 'Aisha Nyambura',
    university: 'University of Nairobi',
    program: 'BSc. Civil Engineering',
    year: 'Year 3',
    initials: 'AN',
    online: true,
    lastSeen: 'Online',
    interests: ['Engineering', 'Nairobi', 'Sports'],
  },
  {
    id: 'david-uganda',
    name: 'David Okello',
    university: 'Makerere University',
    program: 'LLB Law',
    year: 'Year 2',
    initials: 'DO',
    online: true,
    lastSeen: 'Online',
    interests: ['Law', 'Debate', 'Kampala'],
  },
  {
    id: 'grace-tanzania',
    name: 'Grace Mushi',
    university: 'University of Dar es Salaam',
    program: 'BSc. Computer Science',
    year: 'Year 4',
    initials: 'GM',
    online: false,
    lastSeen: '10 min ago',
    interests: ['Tech', 'AI', 'Dar es Salaam'],
  },
  {
    id: 'eric-rwanda',
    name: 'Eric Uwimana',
    university: 'University of Rwanda',
    program: 'BBA Finance',
    year: 'Year 1',
    initials: 'EU',
    online: false,
    lastSeen: '1 hr ago',
    interests: ['Finance', 'Music', 'Kigali'],
  },
]

export const peerGreetings: Record<string, string> = {
  'aisha-kenya':
    'Hey! I\'m Aisha. I\'m doing Civil Engineering at UoN. Happy to share what campus life is like — feel free to ask anything!',
  'david-uganda':
    'Hi there! David here, second-year Law at Makerere. If you\'re thinking about applying, I can walk you through the faculty and the application process.',
  'grace-tanzania':
    'Hello! Grace from UDSM. I\'m in my final year of CS — I can tell you all about the tech scene in Dar and how the CS programme is structured.',
  'eric-rwanda':
    'Hey! I\'m Eric, first-year Finance at the University of Rwanda. New to campus life myself, but happy to help with anything you\'re wondering about.',
}

export const peerReplies = [
  'That\'s a good question. From my experience, the application process is smoother if you start early and keep your documents ready in the dashboard vault.',
  'I\'d recommend comparing universities on the Compare tool before deciding. That\'s what I did — it made the choice much easier.',
  'Campus life here is busy but great — there\'s always an event or a society to join. Are you planning to visit campus before applying?',
  'For scholarships, definitely check the Scholarship Finder on your dashboard. A few of my classmates fund their studies entirely through it.',
  'The admission checker is super accurate — I used it to confirm my grades before I applied. Try it with your country and course.',
  'Honestly the hardest part is waiting for decisions! Keep an eye on your application status in the dashboard and don\'t forget to check your messages.',
]

export function pickAiFallback(): string {
  return aiFallbacks[Math.floor(Math.random() * aiFallbacks.length)]
}

export function pickPeerReply(): string {
  return peerReplies[Math.floor(Math.random() * peerReplies.length)]
}

export function makeMessageId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function nowTime(): string {
  return new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}
