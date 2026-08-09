export interface Message {
  id: string;
  from: string;
  fromAvatar: string;
  fromInitials: string;
  preview: string;
  timestamp: string;
  unread: boolean;
  category: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'university';
  timestamp: string;
  attachment?: { name: string; url: string };
}

export const conversations: Message[] = [
  {
    id: 'makerere-admissions',
    from: 'Makerere University Admissions',
    fromAvatar: '',
    fromInitials: 'MU',
    preview: 'Hello! Do you have any questions regarding the Law Faculty application fee? We are here to help.',
    timestamp: '10:42 AM',
    unread: true,
    category: 'Admissions',
  },
  {
    id: 'uon-admissions',
    from: 'University of Nairobi Admissions',
    fromAvatar: '',
    fromInitials: 'UN',
    preview: 'Your application for BSc. Civil Engineering has been received. We will review and update you within 2 weeks.',
    timestamp: 'Yesterday',
    unread: true,
    category: 'Admissions',
  },
  {
    id: 'strathmore-finance',
    from: 'Strathmore Finance Office',
    fromAvatar: '',
    fromInitials: 'SF',
    preview: 'Thank you for your scholarship inquiry. Please find attached the financial aid application form for the 2026/27 academic year.',
    timestamp: 'Yesterday',
    unread: false,
    category: 'Scholarships',
  },
  {
    id: 'eastlink-support',
    from: 'EastLink Student Support',
    fromAvatar: '',
    fromInitials: 'ES',
    preview: 'Tip: Use our Compare feature to evaluate up to 3 universities side-by-side before making your decision.',
    timestamp: 'Jul 28',
    unread: false,
    category: 'Admissions',
  },
];

export const chatMessages: ChatMessage[] = [
  {
    id: 'm1',
    text: 'Good morning! I\'m interested in applying to Makerere University for the Law program. Could you guide me through the process?',
    sender: 'user',
    timestamp: '10:30 AM',
  },
  {
    id: 'm2',
    text: 'Good morning! Thank you for your interest in Makerere University\'s Law program. I\'d be happy to help you with the application process.',
    sender: 'university',
    timestamp: '10:32 AM',
  },
  {
    id: 'm3',
    text: 'Here\'s our application guide for the Faculty of Law. It includes all requirements, deadlines, and fee information.',
    sender: 'university',
    timestamp: '10:33 AM',
    attachment: { name: 'Law_Application_Guide_2026.pdf', url: '#' },
  },
  {
    id: 'm4',
    text: 'Thank you! Could you also tell me about scholarship opportunities for international students?',
    sender: 'user',
    timestamp: '10:35 AM',
  },
  {
    id: 'm5',
    text: 'Certainly! We offer several merit-based scholarships for international students. Our East African Community Scholarship covers up to 50% of tuition for outstanding students from EAC partner states.',
    sender: 'university',
    timestamp: '10:38 AM',
  },
  {
    id: 'm6',
    text: 'That sounds great! What are the entry requirements for the LLB program?',
    sender: 'user',
    timestamp: '10:40 AM',
  },
];
