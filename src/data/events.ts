export interface Event {
  id: string;
  title: string;
  university: string;
  date: string;
  time: string;
  type: string;
  description: string;
  image: string;
  featured?: boolean;
}

export const events: Event[] = [
  {
    id: 'strathmore-open-day',
    title: 'Strathmore University Open Day',
    university: 'Strathmore University',
    date: 'Aug 15, 2026',
    time: '9:00 AM - 4:00 PM',
    type: 'Open Day',
    description: 'Explore Strathmore\'s programs, tour the campus, meet faculty, and learn about admission requirements.',
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&q=80&w=800',
    featured: true,
  },
  {
    id: 'makerere-engineering-tour',
    title: 'Makerere Engineering Virtual Tour',
    university: 'Makerere University',
    date: 'Aug 20, 2026',
    time: '2:00 PM - 4:00 PM EAT',
    type: 'Virtual Tour',
    description: 'Virtual walkthrough of Makerere\'s engineering labs and facilities with live Q&A from current students.',
    image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'usiu-career-fair',
    title: 'USIU-Africa Career Fair 2026',
    university: 'USIU-Africa',
    date: 'Sep 5, 2026',
    time: '10:00 AM - 5:00 PM',
    type: 'Career Fair',
    description: 'Connect with top employers from across East Africa. Bring your CV and dress professionally.',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'uds-virtual-open-day',
    title: 'UDSM Virtual Open Day',
    university: 'University of Dar es Salaam',
    date: 'Sep 12, 2026',
    time: '10:00 AM - 3:00 PM',
    type: 'Virtual Open Day',
    description: 'Learn about UDSM\'s academic programs, research opportunities, and campus life from anywhere.',
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'ur-info-session',
    title: 'University of Rwanda Info Session',
    university: 'University of Rwanda',
    date: 'Sep 25, 2026',
    time: '11:00 AM - 1:00 PM',
    type: 'Info Session',
    description: 'Discover the University of Rwanda\'s undergraduate and postgraduate programs for the 2027 academic year.',
    image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'aau-global-webinar',
    title: 'AAU Global Student Webinar',
    university: 'Addis Ababa University',
    date: 'Oct 3, 2026',
    time: '3:00 PM - 5:00 PM EAT',
    type: 'Webinar',
    description: 'International student webinar covering admissions, scholarships, housing, and student life at AAU.',
    image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&q=80&w=800',
  },
];
